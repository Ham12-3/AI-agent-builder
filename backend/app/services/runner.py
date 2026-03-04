"""
Workflow runner engine.
Executes nodes in topological order from the trigger node.
"""
import json
import time
import traceback
from collections import defaultdict, deque
from datetime import datetime, timezone

import httpx

from app.core.config import settings
from app.core.database import SessionLocal
from app.models.models import (
    Execution, ExecutionStep, ExecutionStatus, Node, Edge, Workflow,
)


def _log(step: ExecutionStep, level: str, message: str):
    """Append a log entry to the step."""
    step.logs = [*step.logs, {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "level": level,
        "message": message,
    }]


def _topological_sort(nodes: list[Node], edges: list[Edge]) -> list[Node]:
    """Returns nodes in execution order via topological sort (Kahn's algorithm)."""
    graph: dict[str, list[str]] = defaultdict(list)
    in_degree: dict[str, int] = {str(n.id): 0 for n in nodes}
    node_map = {str(n.id): n for n in nodes}

    for e in edges:
        src, tgt = str(e.source_node_id), str(e.target_node_id)
        graph[src].append(tgt)
        in_degree[tgt] = in_degree.get(tgt, 0) + 1

    queue = deque(nid for nid, deg in in_degree.items() if deg == 0)
    ordered = []

    while queue:
        nid = queue.popleft()
        if nid in node_map:
            ordered.append(node_map[nid])
        for neighbor in graph[nid]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return ordered


def _get_outgoing_edges(node_id: str, edges: list[Edge], handle: str | None = None) -> list[Edge]:
    """Get edges leaving a node, optionally filtered by source_handle."""
    result = [e for e in edges if str(e.source_node_id) == node_id]
    if handle:
        result = [e for e in result if e.source_handle == handle]
    return result


# ── Node Handlers ──

def _run_manual_trigger(node: Node, input_data: dict, config: dict) -> dict:
    return input_data


def _run_llm(node: Node, input_data: dict, config: dict) -> dict:
    """Call an OpenAI-compatible LLM API."""
    api_key = config.get("api_key") or settings.OPENAI_API_KEY
    base_url = config.get("base_url") or settings.OPENAI_BASE_URL
    model = config.get("model", "gpt-3.5-turbo")
    system_prompt = config.get("system_prompt", "You are a helpful assistant.")
    prompt_template = config.get("prompt_template", "{{input}}")
    temperature = config.get("temperature", 0.7)

    # Template variable substitution
    user_message = prompt_template
    for key, val in input_data.items():
        user_message = user_message.replace("{{" + key + "}}", str(val))

    if not api_key:
        return {"error": "No API key configured", "response": ""}

    with httpx.Client(timeout=60) as client:
        resp = client.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message},
                ],
                "temperature": temperature,
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return {
            "response": data["choices"][0]["message"]["content"],
            "model": model,
            "usage": data.get("usage", {}),
        }


def _run_http_request(node: Node, input_data: dict, config: dict) -> dict:
    method = config.get("method", "GET").upper()
    url = config.get("url", "")
    headers = config.get("headers", {})
    body = config.get("body")

    # Template substitution in URL and body
    for key, val in input_data.items():
        url = url.replace("{{" + key + "}}", str(val))
        if body and isinstance(body, str):
            body = body.replace("{{" + key + "}}", str(val))

    with httpx.Client(timeout=30) as client:
        resp = client.request(method, url, headers=headers, content=body)
        try:
            response_data = resp.json()
        except Exception:
            response_data = resp.text
        return {
            "status_code": resp.status_code,
            "response": response_data,
            "headers": dict(resp.headers),
        }


def _run_condition(node: Node, input_data: dict, config: dict) -> dict:
    """Evaluate a simple condition expression. Returns {result: true/false, branch: 'true'|'false'}."""
    expression = config.get("expression", "true")

    # Simple safe evaluation: support basic comparisons
    try:
        # Make input_data available as variables
        result = eval(expression, {"__builtins__": {}}, input_data)  # noqa: S307
        branch = "true" if result else "false"
    except Exception as e:
        branch = "false"
        result = False

    return {"result": bool(result), "branch": branch}


def _run_code(node: Node, input_data: dict, config: dict) -> dict:
    """
    Run user-provided Python code.
    TODO: Sandbox this properly (Docker container, subprocess with resource limits, etc.)
    WARNING: Currently runs unsandboxed on the server. Only for trusted code.
    """
    code = config.get("code", "result = input_data")
    local_vars = {"input_data": input_data, "result": None}

    try:
        exec(code, {"__builtins__": {"len": len, "str": str, "int": int, "float": float, "list": list, "dict": dict, "bool": bool, "print": print, "range": range, "enumerate": enumerate, "zip": zip, "map": map, "filter": filter, "sorted": sorted, "json": json}}, local_vars)  # noqa: S102
        return {"result": local_vars.get("result")}
    except Exception as e:
        return {"error": str(e)}


def _run_output(node: Node, input_data: dict, config: dict) -> dict:
    return {"output": input_data}


NODE_HANDLERS = {
    "manual_trigger": _run_manual_trigger,
    "llm": _run_llm,
    "http_request": _run_http_request,
    "condition": _run_condition,
    "code": _run_code,
    "output": _run_output,
}


def run_workflow(execution_id: str):
    """Main runner function. Called by RQ worker or synchronously."""
    db = SessionLocal()
    try:
        execution = db.query(Execution).filter(Execution.id == execution_id).first()
        if not execution:
            return

        execution.status = ExecutionStatus.RUNNING
        db.commit()

        workflow = db.query(Workflow).filter(Workflow.id == execution.workflow_id).first()
        nodes = db.query(Node).filter(Node.workflow_id == workflow.id).all()
        edges = db.query(Edge).filter(Edge.workflow_id == workflow.id).all()

        if not nodes:
            execution.status = ExecutionStatus.SUCCESS
            execution.finished_at = datetime.now(timezone.utc)
            execution.duration_ms = 0
            db.commit()
            return

        # Topological sort
        ordered_nodes = _topological_sort(nodes, edges)

        # Output accumulator: node_id -> output dict
        node_outputs: dict[str, dict] = {}
        start_time = time.time()

        # Determine which nodes to skip (for condition branching)
        skip_nodes: set[str] = set()

        for node in ordered_nodes:
            nid = str(node.id)

            if nid in skip_nodes:
                continue

            # Gather inputs from upstream nodes
            incoming_edges = [e for e in edges if str(e.target_node_id) == nid]
            input_data = dict(execution.trigger_data) if not incoming_edges else {}
            for e in incoming_edges:
                src_output = node_outputs.get(str(e.source_node_id), {})
                input_data.update(src_output)

            # Create execution step
            step = ExecutionStep(
                execution_id=execution.id,
                node_id=node.id,
                node_type=node.type,
                node_label=node.label,
                status=ExecutionStatus.RUNNING,
                input_data=input_data,
                logs=[],
            )
            db.add(step)
            db.commit()

            _log(step, "INFO", f"Executing node '{node.label}' (type: {node.type})")
            step_start = time.time()

            try:
                handler = NODE_HANDLERS.get(node.type)
                if not handler:
                    raise ValueError(f"Unknown node type: {node.type}")

                output = handler(node, input_data, node.config or {})
                node_outputs[nid] = output

                step.output_data = output
                step.status = ExecutionStatus.SUCCESS
                _log(step, "INFO", f"Node '{node.label}' completed successfully")

                # Handle condition branching
                if node.type == "condition":
                    branch = output.get("branch", "true")
                    # Skip nodes on the wrong branch
                    outgoing = _get_outgoing_edges(nid, edges)
                    for e in outgoing:
                        if e.source_handle != branch:
                            skip_nodes.add(str(e.target_node_id))

            except Exception as e:
                step.status = ExecutionStatus.ERROR
                step.error = str(e)
                step.output_data = {"error": str(e)}
                node_outputs[nid] = {"error": str(e)}
                _log(step, "ERROR", f"Node '{node.label}' failed: {str(e)}")
                _log(step, "ERROR", traceback.format_exc())

                execution.status = ExecutionStatus.ERROR
                execution.error = f"Node '{node.label}' failed: {str(e)}"

            step.finished_at = datetime.now(timezone.utc)
            step.duration_ms = (time.time() - step_start) * 1000
            db.commit()

            if execution.status == ExecutionStatus.ERROR:
                break

        if execution.status != ExecutionStatus.ERROR:
            execution.status = ExecutionStatus.SUCCESS

        execution.finished_at = datetime.now(timezone.utc)
        execution.duration_ms = (time.time() - start_time) * 1000
        db.commit()

    except Exception as e:
        execution.status = ExecutionStatus.ERROR
        execution.error = str(e)
        execution.finished_at = datetime.now(timezone.utc)
        db.commit()
    finally:
        db.close()
