from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import User, Project, Workflow, Node, Edge
from app.schemas.schemas import (
    WorkflowCreate, WorkflowSave, WorkflowOut, WorkflowListOut,
)

router = APIRouter(prefix="/projects/{project_id}/workflows", tags=["workflows"])


def _get_project(project_id: UUID, user: User, db: Session) -> Project:
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.get("", response_model=list[WorkflowListOut])
def list_workflows(project_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_project(project_id, user, db)
    return db.query(Workflow).filter(Workflow.project_id == project_id).order_by(Workflow.updated_at.desc()).all()


@router.post("", response_model=WorkflowOut, status_code=status.HTTP_201_CREATED)
def create_workflow(project_id: UUID, data: WorkflowCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_project(project_id, user, db)
    wf = Workflow(project_id=project_id, name=data.name)
    db.add(wf)
    db.commit()
    db.refresh(wf)
    return wf


@router.get("/{workflow_id}", response_model=WorkflowOut)
def get_workflow(project_id: UUID, workflow_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_project(project_id, user, db)
    wf = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.project_id == project_id).first()
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return wf


@router.put("/{workflow_id}", response_model=WorkflowOut)
def save_workflow(project_id: UUID, workflow_id: UUID, data: WorkflowSave, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Full save: replaces all nodes and edges for this workflow."""
    _get_project(project_id, user, db)
    wf = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.project_id == project_id).first()
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")

    if data.name is not None:
        wf.name = data.name

    # Clear existing nodes/edges
    db.query(Edge).filter(Edge.workflow_id == workflow_id).delete()
    db.query(Node).filter(Node.workflow_id == workflow_id).delete()
    db.flush()

    # Map client IDs → new DB UUIDs
    id_map: dict[str, UUID] = {}

    for n in data.nodes:
        node = Node(
            workflow_id=workflow_id,
            type=n.type,
            label=n.label,
            position_x=n.position_x,
            position_y=n.position_y,
            config=n.config,
        )
        db.add(node)
        db.flush()
        if n.id:
            id_map[n.id] = node.id

    for e in data.edges:
        src = id_map.get(e.source_node_id)
        tgt = id_map.get(e.target_node_id)
        if not src or not tgt:
            continue
        edge = Edge(
            workflow_id=workflow_id,
            source_node_id=src,
            target_node_id=tgt,
            source_handle=e.source_handle,
            target_handle=e.target_handle,
        )
        db.add(edge)

    wf.version += 1
    db.commit()
    db.refresh(wf)
    return wf


@router.delete("/{workflow_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workflow(project_id: UUID, workflow_id: UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_project(project_id, user, db)
    wf = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.project_id == project_id).first()
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow not found")
    db.delete(wf)
    db.commit()
