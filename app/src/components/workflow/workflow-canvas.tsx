"use client";

import { useCallback } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  NodeTypes,
} from "reactflow";
import "reactflow/dist/style.css";
import { useWorkflowStore } from "@/store/workflow-store";
import { TriggerNode } from "./trigger-node";
import { StepNode } from "./step-node";
import { ActionNode } from "./action-node";

const nodeTypes: NodeTypes = {
  triggerNode: TriggerNode,
  stepNode: StepNode,
  actionNode: ActionNode,
};

export function WorkflowCanvas() {
  const {
    getActiveWorkflow,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    selectedNodeId,
  } = useWorkflowStore();

  const workflow = getActiveWorkflow();
  const nodes = workflow?.nodes || [];
  const edges = workflow?.edges || [];

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  return (
    <div className="flex-1 h-full">
      <ReactFlow
        nodes={nodes.map((n) => ({
          ...n,
          selected: n.id === selectedNodeId,
        }))}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        defaultEdgeOptions={{
          type: "smoothstep",
          style: { stroke: "#cbd5e1", strokeWidth: 2 },
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#d1d5db"
          className="!bg-background-light"
        />
        <Controls
          position="bottom-left"
          showInteractive={false}
          className="!bg-white !border !border-slate-200 !rounded-lg !shadow-md"
        />
      </ReactFlow>
    </div>
  );
}
