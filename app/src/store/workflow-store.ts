import { create } from "zustand";
import {
  Node,
  Edge,
  Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from "reactflow";

export type NodeType = "trigger" | "step" | "action";

export interface Outcome {
  id: string;
  label: string;
  description: string;
  color: "emerald" | "red" | "yellow" | "blue" | "purple";
  icon: string;
}

export interface WorkflowNodeData {
  label: string;
  description: string;
  type: NodeType;
  icon: string;
  colorAccent: string;
  outcomes?: Outcome[];
  stepName?: string;
  behavior?: string;
  rules?: string;
  resources?: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

interface WorkflowState {
  workflows: Workflow[];
  activeWorkflowId: string;
  selectedNodeId: string | null;
  sidebarOpen: boolean;

  // Node & Edge actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;

  // Selection
  selectNode: (nodeId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;

  // Node data updates
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  addOutcome: (nodeId: string, outcome: Outcome) => void;
  removeOutcome: (nodeId: string, outcomeId: string) => void;

  // Workflow CRUD
  addWorkflow: (workflow: Workflow) => void;
  removeWorkflow: (workflowId: string) => void;
  setActiveWorkflow: (workflowId: string) => void;

  // Helpers
  getActiveWorkflow: () => Workflow | undefined;
  getSelectedNode: () => Node<WorkflowNodeData> | undefined;
}

const defaultNodes: Node<WorkflowNodeData>[] = [
  {
    id: "trigger-1",
    type: "triggerNode",
    position: { x: 80, y: 140 },
    data: {
      label: "Incoming Call",
      description: "Triggered when a new call is received on +1 (555) 0123",
      type: "trigger",
      icon: "call",
      colorAccent: "emerald",
    },
  },
  {
    id: "step-1",
    type: "stepNode",
    position: { x: 420, y: 200 },
    data: {
      label: "Call Qualification",
      description:
        "Ask preliminary questions to determine intent and route accordingly.",
      type: "step",
      icon: "filter_alt",
      colorAccent: "pink",
      stepName: "Call Qualification",
      outcomes: [
        {
          id: "o1",
          label: "Qualified",
          description: "Route to human agent",
          color: "emerald",
          icon: "check",
        },
        {
          id: "o2",
          label: "Ineligible",
          description: "End interaction",
          color: "red",
          icon: "close",
        },
        {
          id: "o3",
          label: "Voicemail",
          description: "Record message",
          color: "yellow",
          icon: "mic",
        },
      ],
    },
  },
  {
    id: "action-1",
    type: "actionNode",
    position: { x: 820, y: 80 },
    data: {
      label: "Handle Ineligible",
      description: "Politely decline and end call.",
      type: "action",
      icon: "block",
      colorAccent: "pink",
    },
  },
  {
    id: "action-2",
    type: "actionNode",
    position: { x: 820, y: 340 },
    data: {
      label: "Route to Human",
      description: "Forward call to sales department.",
      type: "action",
      icon: "support_agent",
      colorAccent: "blue",
    },
  },
];

const defaultEdges: Edge[] = [
  {
    id: "e-trigger-step",
    source: "trigger-1",
    target: "step-1",
    type: "smoothstep",
    animated: false,
  },
  {
    id: "e-step-action1",
    source: "step-1",
    target: "action-1",
    type: "smoothstep",
    animated: false,
  },
  {
    id: "e-step-action2",
    source: "step-1",
    target: "action-2",
    type: "smoothstep",
    animated: false,
  },
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  workflows: [
    {
      id: "wf-1",
      name: "Call Handling Workflow",
      nodes: defaultNodes,
      edges: defaultEdges,
    },
  ],
  activeWorkflowId: "wf-1",
  selectedNodeId: null,
  sidebarOpen: false,

  onNodesChange: (changes) => {
    set((state) => {
      const workflow = state.workflows.find(
        (w) => w.id === state.activeWorkflowId
      );
      if (!workflow) return state;
      return {
        workflows: state.workflows.map((w) =>
          w.id === state.activeWorkflowId
            ? { ...w, nodes: applyNodeChanges(changes, w.nodes) }
            : w
        ),
      };
    });
  },

  onEdgesChange: (changes) => {
    set((state) => {
      const workflow = state.workflows.find(
        (w) => w.id === state.activeWorkflowId
      );
      if (!workflow) return state;
      return {
        workflows: state.workflows.map((w) =>
          w.id === state.activeWorkflowId
            ? { ...w, edges: applyEdgeChanges(changes, w.edges) }
            : w
        ),
      };
    });
  },

  onConnect: (connection) => {
    set((state) => ({
      workflows: state.workflows.map((w) =>
        w.id === state.activeWorkflowId
          ? { ...w, edges: addEdge(connection, w.edges) }
          : w
      ),
    }));
  },

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId, sidebarOpen: nodeId !== null });
  },

  setSidebarOpen: (open) => {
    set({ sidebarOpen: open, selectedNodeId: open ? get().selectedNodeId : null });
  },

  updateNodeData: (nodeId, data) => {
    set((state) => ({
      workflows: state.workflows.map((w) =>
        w.id === state.activeWorkflowId
          ? {
              ...w,
              nodes: w.nodes.map((n) =>
                n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
              ),
            }
          : w
      ),
    }));
  },

  addOutcome: (nodeId, outcome) => {
    set((state) => ({
      workflows: state.workflows.map((w) =>
        w.id === state.activeWorkflowId
          ? {
              ...w,
              nodes: w.nodes.map((n) =>
                n.id === nodeId
                  ? {
                      ...n,
                      data: {
                        ...n.data,
                        outcomes: [...(n.data.outcomes || []), outcome],
                      },
                    }
                  : n
              ),
            }
          : w
      ),
    }));
  },

  removeOutcome: (nodeId, outcomeId) => {
    set((state) => ({
      workflows: state.workflows.map((w) =>
        w.id === state.activeWorkflowId
          ? {
              ...w,
              nodes: w.nodes.map((n) =>
                n.id === nodeId
                  ? {
                      ...n,
                      data: {
                        ...n.data,
                        outcomes: (n.data.outcomes || []).filter(
                          (o) => o.id !== outcomeId
                        ),
                      },
                    }
                  : n
              ),
            }
          : w
      ),
    }));
  },

  addWorkflow: (workflow) => {
    set((state) => ({
      workflows: [...state.workflows, workflow],
      activeWorkflowId: workflow.id,
    }));
  },

  removeWorkflow: (workflowId) => {
    set((state) => {
      const remaining = state.workflows.filter((w) => w.id !== workflowId);
      return {
        workflows: remaining,
        activeWorkflowId: remaining[0]?.id || "",
      };
    });
  },

  setActiveWorkflow: (workflowId) => {
    set({ activeWorkflowId: workflowId, selectedNodeId: null, sidebarOpen: false });
  },

  getActiveWorkflow: () => {
    const state = get();
    return state.workflows.find((w) => w.id === state.activeWorkflowId);
  },

  getSelectedNode: () => {
    const state = get();
    const workflow = state.workflows.find(
      (w) => w.id === state.activeWorkflowId
    );
    if (!workflow || !state.selectedNodeId) return undefined;
    return workflow.nodes.find((n) => n.id === state.selectedNodeId) as
      | Node<WorkflowNodeData>
      | undefined;
  },
}));
