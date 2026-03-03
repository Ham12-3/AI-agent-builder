"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { WorkflowNodeData } from "@/store/workflow-store";

const outcomeColorMap: Record<string, string> = {
  emerald: "bg-emerald-500",
  red: "bg-red-500",
  yellow: "bg-yellow-500",
  blue: "bg-blue-500",
  purple: "bg-purple-500",
};

function StepNodeComponent({ data, selected }: NodeProps<WorkflowNodeData>) {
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
      className={`w-[300px] bg-white rounded-xl cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-primary border-transparent shadow-xl shadow-blue-900/5"
          : "shadow-lg border border-slate-200 hover:border-primary"
      }`}
    >
      <div
        className={`h-1.5 w-full ${
          accentColors[data.colorAccent] || "bg-pink-500"
        } rounded-t-xl`}
      />
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`${
                iconBgColors[data.colorAccent] || "bg-pink-100 text-pink-600"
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
        <p className="text-xs text-slate-500 leading-relaxed mb-3">
          {data.description}
        </p>
        {data.outcomes && data.outcomes.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {data.outcomes.map((outcome) => (
              <span
                key={outcome.id}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-[10px] font-medium text-slate-600"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    outcomeColorMap[outcome.color] || "bg-slate-400"
                  }`}
                />
                {outcome.label}
              </span>
            ))}
          </div>
        )}
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-white !border-2 !border-slate-300 !rounded-full"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-white !border-2 !border-primary !rounded-full"
      />
    </div>
  );
}

export const StepNode = memo(StepNodeComponent);
