from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings

# RQ uses fork() which is unavailable on Windows – import lazily
try:
    from redis import Redis
    from rq import Queue
    _HAS_RQ = True
except Exception:
    _HAS_RQ = False
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import User, Project, Workflow, Execution, ExecutionStatus
from app.schemas.schemas import ExecutionStart, ExecutionOut, ExecutionListOut

router = APIRouter(prefix="/projects/{project_id}/workflows/{workflow_id}/executions", tags=["executions"])


def _get_workflow(project_id: UUID, workflow_id: UUID, user: User, db: Session) -> Workflow:
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    wf = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.project_id == project_id).first()
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return wf


@router.post("", response_model=ExecutionOut, status_code=201)
def start_execution(
    project_id: UUID,
    workflow_id: UUID,
    data: ExecutionStart,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    wf = _get_workflow(project_id, workflow_id, user, db)

    execution = Execution(workflow_id=wf.id, trigger_data=data.trigger_data)
    db.add(execution)
    db.commit()
    db.refresh(execution)

    # Enqueue the run (falls back to sync when RQ/Redis unavailable)
    enqueued = False
    if _HAS_RQ:
        try:
            redis_conn = Redis.from_url(settings.REDIS_URL)
            q = Queue(connection=redis_conn)
            q.enqueue("app.services.runner.run_workflow", str(execution.id))
            enqueued = True
        except Exception:
            pass

    if not enqueued:
        from app.services.runner import run_workflow
        run_workflow(str(execution.id))
        db.refresh(execution)

    return execution


@router.get("", response_model=list[ExecutionListOut])
def list_executions(
    project_id: UUID,
    workflow_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_workflow(project_id, workflow_id, user, db)
    return (
        db.query(Execution)
        .filter(Execution.workflow_id == workflow_id)
        .order_by(Execution.started_at.desc())
        .limit(50)
        .all()
    )


@router.get("/{execution_id}", response_model=ExecutionOut)
def get_execution(
    project_id: UUID,
    workflow_id: UUID,
    execution_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_workflow(project_id, workflow_id, user, db)
    ex = db.query(Execution).filter(Execution.id == execution_id, Execution.workflow_id == workflow_id).first()
    if not ex:
        raise HTTPException(status_code=404, detail="Execution not found")
    return ex
