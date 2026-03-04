"use client";

import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { ConfigPanel } from "@/components/workflow/config-panel";
import { ReactFlowProvider } from "reactflow";

export default function WorkflowsPage() {
  return (
    <div className="flex flex-1 overflow-hidden relative">
      <ReactFlowProvider>
        <WorkflowCanvas />
        <ConfigPanel />
      </ReactFlowProvider>
    </div>
  );
}
