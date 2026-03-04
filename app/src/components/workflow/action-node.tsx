"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { WorkflowNodeData } from "@/store/workflow-store";

function ActionNodeComponent({ data, selected }: NodeProps<WorkflowNodeData>) {
  const accentColors: Record<string, string> = {
    pink: "bg-pink-500",
    blue: "bg-blue-500",
    emerald: "bg-emerald-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
  };

  const iconBgColors: Record<string, string> = {
    pink: "bg-pink-100 text-pink-600",
    blue: "bg-blue-100 text-blue-600",
    emerald: "bg-emerald-100 text-emerald-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div
      className={`w-[240px] bg-white rounded-xl shadow-lg group cursor-pointer transition-colors ${
        selected
          ? "ring-2 ring-primary border-transparent shadow-xl shadow-blue-900/5"
          : "border border-slate-200 hover:border-primary"
      }`}
    >
      <div
        className={`h-1.5 w-full ${
          accentColors[data.colorAccent] || "bg-blue-500"
        } rounded-t-xl`}
      />
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`${
                iconBgColors[data.colorAccent] || "bg-blue-100 text-blue-600"
              } p-1.5 rounded-lg material-symbols-outlined text-[18px]`}
            >
              {data.icon}
            </span>
            <h3 className="font-bold text-sm text-slate-900">{data.label}</h3>
          </div>
          <span className="material-symbols-outlined text-slate-400 text-[18px]">
            more_horiz
          </span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          {data.description}
        </p>
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-white !border-2 !border-slate-300 !rounded-full"
      />
    </div>
  );
}

export const ActionNode = memo(ActionNodeComponent);
