"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import ReactFlow, {
  Background,
  Controls,
  Node,
  Edge,
  Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";

import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { FlowNode } from "@/components/workflow/custom-nodes";
import { NodePalette } from "@/components/workflow/node-palette";
import { ConfigPanelEditor } from "@/components/workflow/config-panel-editor";
import { ExecutionLog } from "@/components/workflow/execution-log";
import Link from "next/link";

const nodeTypes = {
  flowNode: FlowNode,
};

export default function WorkflowEditorPage() {
  const params = useParams();
  const { user, checkAuth } = useAuthStore();
  const projectId = params.projectId as string;
  const workflowId = params.workflowId as string;

  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [workflowName, setWorkflowName] = useState("Untitled Workflow");
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [running, setRunning] = useState(false);
  const [execution, setExecution] = useState<any>(null);
  const [execLoading, setExecLoading] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!user) return;
    loadWorkflow();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [user, projectId, workflowId]);

  const loadWorkflow = async () => {
    try {
      const wf = await api.getWorkflow(projectId, workflowId);
      setWorkflowName(wf.name);
      setNodes(
        wf.nodes.map((n: any) => ({
          id: n.id,
          type: "flowNode",
          position: { x: n.position_x, y: n.position_y },
          data: { label: n.label, type: n.type, config: n.config },
        }))
      );
      setEdges(
        wf.edges.map((e: any) => ({
          id: e.id,
          source: e.source_node_id,
          target: e.target_node_id,
          sourceHandle: e.source_handle !== "default" ? e.source_handle : undefined,
          targetHandle: e.target_handle !== "default" ? e.target_handle : undefined,
          animated: true,
        }))
      );
    } catch (err) {
      console.error("Failed to load workflow", err);
    }
  };

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((eds) => applyEdgeChanges(changes, eds));
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
  }, []);

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const onUpdateNodeData = (nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === nodeId ? { ...n, data: { ...data } } : n))
    );
    setSelectedNode((prev) => (prev?.id === nodeId ? { ...prev, data: { ...data } } : prev));
  };

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData("application/agentflow-type");
      const label = event.dataTransfer.getData("application/agentflow-label");
      if (!nodeType || !reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `node-${Date.now()}`,
        type: "flowNode",
        position,
        data: { label, type: nodeType, config: {} },
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [reactFlowInstance]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveWorkflow(projectId, workflowId, {
        name: workflowName,
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.data.type,
          label: n.data.label,
          position_x: n.position.x,
          position_y: n.position.y,
          config: n.data.config || {},
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source_node_id: e.source,
          target_node_id: e.target,
          source_handle: e.sourceHandle || "default",
          target_handle: e.targetHandle || "default",
        })),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      // Reload to get new IDs
      await loadWorkflow();
    } catch (err) {
      console.error("Save failed", err);
    } finally {
      setSaving(false);
    }
  };

  const handleRun = async () => {
    // Save first
    await handleSave();
    setRunning(true);
    setExecLoading(true);
    try {
      const exec = await api.startExecution(projectId, workflowId, { input: "Sample input data" });
      setExecution(exec);
      setExecLoading(false);

      // Poll for updates
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const updated = await api.getExecution(projectId, workflowId, exec.id);
          setExecution(updated);
          if (updated.status === "success" || updated.status === "error") {
            clearInterval(pollRef.current!);
            pollRef.current = null;
            setRunning(false);
          }
        } catch {}
      }, 1000);
    } catch (err) {
      console.error("Run failed", err);
      setRunning(false);
      setExecLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background-light">
      {/* Top Bar */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 bg-white px-6 py-3 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">account_tree</span>
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold leading-tight tracking-tight">AgentFlow</h1>
            <span className="text-slate-400">/</span>
            <input
              className="bg-transparent border-none focus:ring-1 focus:ring-primary rounded px-2 py-1 text-base font-medium text-slate-800 hover:bg-slate-100 transition-colors w-48 truncate"
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
            />
          </div>
          {saved && (
            <span className="ml-2 inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              Saved
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center rounded-lg h-9 px-4 bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px] mr-2">save</span>
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="flex items-center justify-center rounded-lg h-9 px-5 bg-primary text-white text-sm font-semibold shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px] mr-2">play_arrow</span>
            {running ? "Running..." : "Run Workflow"}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        <NodePalette />

        {/* Canvas */}
        <main className="flex-1 relative" onDrop={onDrop} onDragOver={onDragOver}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onInit={setReactFlowInstance}
            nodeTypes={nodeTypes}
            fitView
            className="bg-background-light"
          >
            <Background gap={20} size={1} color="#cbd5e1" />
            <Controls />
          </ReactFlow>
        </main>

        {/* Config Panel */}
        {selectedNode && (
          <ConfigPanelEditor
            node={selectedNode}
            onUpdate={onUpdateNodeData}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>

      {/* Execution Log */}
      <ExecutionLog execution={execution} loading={execLoading} />
    </div>
  );
}
