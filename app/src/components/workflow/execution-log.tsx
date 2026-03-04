"use client";

interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
}

interface ExecutionLogProps {
  execution: any | null;
  loading: boolean;
}

const levelColors: Record<string, string> = {
  INFO: "text-blue-400",
  ERROR: "text-red-400",
  WARN: "text-amber-400",
  NODE: "text-purple-400",
  STREAM: "text-emerald-400",
};

const statusColors: Record<string, { bg: string; text: string }> = {
  queued: { bg: "bg-slate-100", text: "text-slate-600" },
  running: { bg: "bg-blue-100", text: "text-blue-700" },
  success: { bg: "bg-emerald-100", text: "text-emerald-700" },
  error: { bg: "bg-red-100", text: "text-red-700" },
};

export function ExecutionLog({ execution, loading }: ExecutionLogProps) {
  const isRunning = execution?.status === "running" || execution?.status === "queued";

  return (
    <div className="h-52 border-t border-slate-200 bg-white shrink-0 flex flex-col z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="px-4 py-2 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[18px] text-slate-500">terminal</span>
          <h3 className="text-sm font-semibold text-slate-700">Execution Log</h3>
          {execution && (
            <>
              {isRunning && (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-xs text-emerald-600 font-medium">Running...</span>
                </>
              )}
              {execution.status === "success" && (
                <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  Success ({execution.duration_ms?.toFixed(0)}ms)
                </span>
              )}
              {execution.status === "error" && (
                <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">error</span>
                  Error
                </span>
              )}
            </>
          )}
        </div>
      </div>
      <div className="flex-1 p-4 font-mono text-xs overflow-y-auto bg-slate-900 text-slate-300 space-y-1">
        {loading && (
          <div className="text-slate-500">Loading execution data...</div>
        )}
        {!loading && !execution && (
          <div className="text-slate-500">Click &quot;Run Workflow&quot; to start an execution.</div>
        )}
        {execution?.steps?.map((step: any) => (
          <div key={step.id} className="space-y-1">
            <div className="flex gap-3">
              <span className="text-slate-500 shrink-0">
                {new Date(step.started_at).toLocaleTimeString()}
              </span>
              <span className={statusColors[step.status]?.text || "text-slate-400"}>
                [{step.status.toUpperCase()}]
              </span>
              <span>
                {step.node_label} ({step.node_type})
                {step.duration_ms != null && ` - ${step.duration_ms.toFixed(0)}ms`}
              </span>
            </div>
            {step.logs?.map((log: LogEntry, i: number) => (
              <div key={i} className="flex gap-3 pl-4">
                <span className="text-slate-500 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className={levelColors[log.level] || "text-slate-400"}>
                  [{log.level}]
                </span>
                <span>{log.message}</span>
              </div>
            ))}
            {step.error && (
              <div className="flex gap-3 pl-4 text-red-400">
                <span>Error: {step.error}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
