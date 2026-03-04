"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { AppHeader } from "@/components/layout/app-header";
import Link from "next/link";

const statusBadge: Record<string, { bg: string; text: string; icon: string }> = {
  success: { bg: "bg-emerald-100", text: "text-emerald-700", icon: "check_circle" },
  error: { bg: "bg-red-100", text: "text-red-700", icon: "error" },
  running: { bg: "bg-blue-100", text: "text-blue-700", icon: "sync" },
  queued: { bg: "bg-slate-100", text: "text-slate-600", icon: "schedule" },
};

const stepIcons: Record<string, string> = {
  manual_trigger: "play_circle",
  llm: "smart_toy",
  http_request: "api",
  condition: "call_split",
  code: "code",
  output: "output",
};

export default function RunDetailsPage() {
  const params = useParams();
  const { checkAuth } = useAuthStore();
  const projectId = params.projectId as string;
  const workflowId = params.workflowId as string;
  const executionId = params.executionId as string;

  const [execution, setExecution] = useState<any>(null);
  const [selectedStep, setSelectedStep] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    loadExecution();
  }, []);

  const loadExecution = async () => {
    try {
      const data = await api.getExecution(projectId, workflowId, executionId);
      setExecution(data);
      if (data.steps?.length > 0) setSelectedStep(data.steps[0]);
    } catch {} finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <div className="flex-1 flex items-center justify-center text-slate-500">Execution not found.</div>
      </div>
    );
  }

  const badge = statusBadge[execution.status] || statusBadge.queued;

  return (
    <div className="min-h-screen flex flex-col bg-background-light">
      <AppHeader />
      <main className="flex flex-1 justify-center py-8 px-8 xl:px-40">
        <div className="flex flex-col w-full max-w-[1200px] flex-1 gap-8">
          {/* Header */}
          <div className="flex flex-wrap justify-between items-end gap-4 bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">
                  Run Execution: <span className="text-slate-500 font-mono text-xl">#{executionId.slice(0, 8)}</span>
                </h1>
                <span className={`flex items-center gap-1 h-6 rounded-full ${badge.bg} ${badge.text} px-3 text-xs font-bold uppercase tracking-wider border`}>
                  <span className="material-symbols-outlined text-[14px]">{badge.icon}</span>
                  {execution.status}
                </span>
              </div>
              <p className="text-slate-500 text-sm">
                Started: {new Date(execution.started_at).toLocaleString()}
                {execution.duration_ms != null && ` • Duration: ${(execution.duration_ms / 1000).toFixed(1)}s`}
              </p>
            </div>
            <Link
              href={`/dashboard/${projectId}/workflows/${workflowId}`}
              className="flex h-8 items-center gap-2 rounded bg-slate-100 px-4 text-sm font-medium border border-slate-200 hover:bg-slate-200 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Editor
            </Link>
          </div>

          {/* Content */}
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Timeline */}
            <div className="w-full lg:w-80 shrink-0 bg-white rounded-lg p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">format_list_numbered</span>
                Execution Steps
              </h3>
              <div className="grid grid-cols-[32px_1fr] gap-x-4">
                {execution.steps?.map((step: any, i: number) => {
                  const isActive = selectedStep?.id === step.id;
                  const isLast = i === execution.steps.length - 1;
                  return (
                    <div key={step.id} className="contents">
                      <div className="flex flex-col items-center gap-1 pt-1">
                        <div className={`flex items-center justify-center size-8 rounded-full ${
                          isActive ? "bg-primary/20 text-primary ring-2 ring-primary ring-offset-2 ring-offset-white" :
                          step.status === "success" ? "bg-emerald-100 text-emerald-600" :
                          step.status === "error" ? "bg-red-100 text-red-600" :
                          "bg-slate-100 text-slate-500"
                        }`}>
                          <span className="material-symbols-outlined text-[18px]">
                            {stepIcons[step.node_type] || "circle"}
                          </span>
                        </div>
                        {!isLast && <div className="w-[2px] bg-slate-200 h-10 grow" />}
                      </div>
                      <div
                        className={`flex flex-col ${isLast ? "pb-2" : "pb-6"} cursor-pointer group`}
                        onClick={() => setSelectedStep(step)}
                      >
                        <p className={`text-sm font-bold ${isActive ? "text-primary" : "text-slate-900"} group-hover:text-primary transition-colors`}>
                          {step.node_label}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(step.started_at).toLocaleTimeString()}
                          {step.duration_ms != null && ` • ${(step.duration_ms / 1000).toFixed(1)}s`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step Details */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
              {selectedStep && (
                <>
                  <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center size-12 rounded-lg bg-primary/10 text-primary">
                        <span className="material-symbols-outlined text-[28px]">
                          {stepIcons[selectedStep.node_type] || "circle"}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{selectedStep.node_label}</h2>
                        <p className="text-sm text-slate-500">{selectedStep.node_type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {selectedStep.duration_ms != null && (
                        <div className="text-sm font-mono text-slate-500">
                          Duration: {(selectedStep.duration_ms / 1000).toFixed(1)}s
                        </div>
                      )}
                      <div className={`text-xs font-medium mt-1 ${
                        selectedStep.status === "success" ? "text-emerald-600" :
                        selectedStep.status === "error" ? "text-red-600" : "text-slate-500"
                      }`}>
                        {selectedStep.status === "success" ? "Completed Successfully" :
                         selectedStep.status === "error" ? "Failed" : selectedStep.status}
                      </div>
                    </div>
                  </div>

                  {/* Input/Output */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <span className="font-bold text-sm flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px] text-slate-400">login</span>
                          Input
                        </span>
                      </div>
                      <div className="p-4 bg-[#1e1e1e] text-slate-300 font-mono text-sm overflow-x-auto min-h-[200px]">
                        <pre><code>{JSON.stringify(selectedStep.input_data, null, 2)}</code></pre>
                      </div>
                    </div>
                    <div className="flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <span className="font-bold text-sm flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px] text-slate-400">logout</span>
                          Output
                        </span>
                      </div>
                      <div className="p-4 bg-[#1e1e1e] text-slate-300 font-mono text-sm overflow-x-auto min-h-[200px]">
                        <pre><code>{JSON.stringify(selectedStep.output_data, null, 2)}</code></pre>
                      </div>
                    </div>
                  </div>

                  {/* Logs */}
                  {selectedStep.logs?.length > 0 && (
                    <div className="flex flex-col rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                        <span className="font-bold text-sm flex items-center gap-2">
                          <span className="material-symbols-outlined text-[18px] text-slate-400">terminal</span>
                          Execution Logs
                        </span>
                      </div>
                      <div className="p-4 bg-[#0d1117] text-slate-300 font-mono text-xs overflow-y-auto max-h-[200px] flex flex-col gap-1">
                        {selectedStep.logs.map((log: any, i: number) => (
                          <div key={i} className="flex gap-4">
                            <span className="text-slate-500 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            <span className={log.level === "ERROR" ? "text-red-400" : "text-blue-400"}>
                              [{log.level}]
                            </span>
                            <span>{log.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedStep.error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-red-700 mb-1">Error</h4>
                      <pre className="text-xs text-red-600 font-mono whitespace-pre-wrap">{selectedStep.error}</pre>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
