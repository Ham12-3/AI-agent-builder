from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, EmailStr


# ── Auth ──
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str = ""


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: UUID
    email: str
    full_name: str
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Projects ──
class ProjectCreate(BaseModel):
    name: str
    description: str = ""
    icon: str = "smart_toy"
    color: str = "blue"


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    status: str | None = None
    icon: str | None = None
    color: str | None = None


class ProjectOut(BaseModel):
    id: UUID
    name: str
    description: str
    status: str
    icon: str
    color: str
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}


# ── Workflows ──
class WorkflowCreate(BaseModel):
    name: str = "Untitled Workflow"


class WorkflowUpdate(BaseModel):
    name: str | None = None


class NodeData(BaseModel):
    id: str | None = None  # client-generated id for React Flow
    type: str
    label: str = ""
    position_x: float = 0
    position_y: float = 0
    config: dict = {}


class EdgeData(BaseModel):
    id: str | None = None
    source_node_id: str
    target_node_id: str
    source_handle: str = "default"
    target_handle: str = "default"


class WorkflowSave(BaseModel):
    name: str | None = None
    nodes: list[NodeData] = []
    edges: list[EdgeData] = []


class NodeOut(BaseModel):
    id: UUID
    type: str
    label: str
    position_x: float
    position_y: float
    config: dict
    model_config = {"from_attributes": True}


class EdgeOut(BaseModel):
    id: UUID
    source_node_id: UUID
    target_node_id: UUID
    source_handle: str
    target_handle: str
    model_config = {"from_attributes": True}


class WorkflowOut(BaseModel):
    id: UUID
    project_id: UUID
    name: str
    version: int
    created_at: datetime
    updated_at: datetime
    nodes: list[NodeOut] = []
    edges: list[EdgeOut] = []
    model_config = {"from_attributes": True}


class WorkflowListOut(BaseModel):
    id: UUID
    project_id: UUID
    name: str
    version: int
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}


# ── Executions ──
class ExecutionStart(BaseModel):
    trigger_data: dict = {}


class ExecutionStepOut(BaseModel):
    id: UUID
    node_id: UUID | None
    node_type: str
    node_label: str
    status: str
    input_data: dict
    output_data: dict
    error: str | None
    started_at: datetime
    finished_at: datetime | None
    duration_ms: float | None
    logs: list
    model_config = {"from_attributes": True}


class ExecutionOut(BaseModel):
    id: UUID
    workflow_id: UUID
    status: str
    trigger_data: dict
    started_at: datetime
    finished_at: datetime | None
    duration_ms: float | None
    error: str | None
    steps: list[ExecutionStepOut] = []
    model_config = {"from_attributes": True}


class ExecutionListOut(BaseModel):
    id: UUID
    workflow_id: UUID
    status: str
    started_at: datetime
    finished_at: datetime | None
    duration_ms: float | None
    model_config = {"from_attributes": True}
