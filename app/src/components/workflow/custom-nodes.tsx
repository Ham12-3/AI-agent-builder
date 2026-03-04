"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";

const nodeStyles: Record<string, { icon: string; iconBg: string; iconColor: string }> = {
  manual_trigger: { icon: "play_circle", iconBg: "bg-orange-100", iconColor: "text-orange-600" },
  llm: { icon: "smart_toy", iconBg: "bg-blue-100", iconColor: "text-blue-600" },
  http_request: { icon: "api", iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  condition: { icon: "call_split", iconBg: "bg-purple-100", iconColor: "text-purple-600" },
  code: { icon: "code", iconBg: "bg-emerald-100", iconColor: "text-emerald-600" },
  output: { icon: "output", iconBg: "bg-rose-100", iconColor: "text-rose-600" },
};

interface FlowNodeData {
  label: string;
  type: string;
  config?: Record<string, any>;
  selected?: boolean;
}

export const FlowNode = memo(({ data, selected }: NodeProps<FlowNodeData>) => {
  const style = nodeStyles[data.type] || nodeStyles.output;
  const isCondition = data.type === "condition";
  const isTrigger = data.type === "manual_trigger";

  return (
    <div
      className={`bg-white rounded-xl shadow-md min-w-[220px] max-w-[280px] transition-all ${
        selected ? "border-2 border-primary ring-4 ring-primary/20" : "border border-slate-200"
      }`}
    >
      {/* Input handle (not for trigger) */}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-4 !h-4 !bg-white !border-2 !border-slate-300"
        />
      )}

      {/* Header */}
      <div className={`px-4 py-3 border-b border-slate-100 flex items-center justify-between ${selected ? "bg-primary/5" : "bg-slate-50"} rounded-t-xl`}>
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-md ${style.iconBg} ${style.iconColor} flex items-center justify-center`}>
            <span className="material-symbols-outlined text-[18px]">{style.icon}</span>
          </div>
          <span className="font-semibold text-sm text-slate-800 truncate">{data.label || data.type}</span>
        </div>
        <button className="text-slate-400 hover:text-slate-600">
          <span className="material-symbols-outlined text-[16px]">more_horiz</span>
        </button>
      </div>

      {/* Body preview */}
      <div className="p-3 space-y-2">
        {data.type === "llm" && data.config?.model && (
          <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100 truncate">
            Model: {data.config.model}
          </div>
        )}
        {data.type === "http_request" && data.config?.url && (
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px] font-bold uppercase">
              {data.config.method || "GET"}
            </span>
            <span className="text-xs text-slate-600 truncate">{data.config.url}</span>
          </div>
        )}
        {data.type === "condition" && data.config?.expression && (
          <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100 font-mono truncate">
            {data.config.expression}
          </div>
        )}
        {data.type === "code" && (
          <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100 font-mono truncate">
            Custom code
          </div>
        )}
        {data.type === "manual_trigger" && (
          <div className="text-xs text-slate-500">Click Run to trigger</div>
        )}
        {data.type === "output" && (
          <div className="text-xs text-slate-500">Final result</div>
        )}
      </div>

      {/* Output handle(s) */}
      {isCondition ? (
        <>
          <Handle
            type="source"
            position={Position.Right}
            id="true"
            style={{ top: "35%" }}
            className="!w-4 !h-4 !bg-emerald-500 !border-2 !border-white"
          />
          <Handle
            type="source"
            position={Position.Right}
            id="false"
            style={{ top: "65%" }}
            className="!w-4 !h-4 !bg-red-500 !border-2 !border-white"
          />
        </>
      ) : (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-4 !h-4 !bg-primary !border-2 !border-white"
        />
      )}
    </div>
  );
});

FlowNode.displayName = "FlowNode";
