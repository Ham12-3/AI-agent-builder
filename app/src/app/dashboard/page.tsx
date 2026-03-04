"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

const iconColors: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-100" },
  purple: { bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-100" },
  orange: { bg: "bg-orange-50", text: "text-orange-600", border: "border-orange-100" },
  green: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100" },
  red: { bg: "bg-red-50", text: "text-red-600", border: "border-red-100" },
};

const statusColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  active: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
  paused: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200", dot: "bg-slate-400" },
  archived: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
};

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await api.listProjects();
      setProjects(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const project = await api.createProject({ name: newName, description: newDesc });
      setShowCreate(false);
      setNewName("");
      setNewDesc("");
      // Create default workflow and navigate
      const workflow = await api.createWorkflow(project.id);
      router.push(`/dashboard/${project.id}/workflows/${workflow.id}`);
    } catch {}
  };

  const handleProjectClick = async (project: any) => {
    try {
      const workflows = await api.listWorkflows(project.id);
      if (workflows.length > 0) {
        router.push(`/dashboard/${project.id}/workflows/${workflows[0].id}`);
      } else {
        const wf = await api.createWorkflow(project.id);
        router.push(`/dashboard/${project.id}/workflows/${wf.id}`);
      }
    } catch {}
  };

  const timeSince = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <main className="flex-1 flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto">
      <div className="flex-1 p-8 lg:p-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Projects</h1>
            <p className="text-slate-500 text-sm">
              Manage your AI agents and workflows across different environments.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg h-10 px-5 bg-primary hover:bg-primary/90 transition-colors text-white gap-2 text-sm font-semibold shadow-sm"
          >
            <span className="material-symbols-outlined !text-lg">add</span>
            <span>Create New Agent</span>
          </button>
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold mb-4">Create New Project</h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Project Name</label>
                  <input
                    autoFocus
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Customer Support Bot"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">Description</label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="What does this agent do?"
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                    Cancel
                  </button>
                  <button onClick={handleCreate} className="px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors">
                    Create
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project) => {
              const color = iconColors[project.color] || iconColors.blue;
              const status = statusColors[project.status] || statusColors.active;
              return (
                <div
                  key={project.id}
                  onClick={() => handleProjectClick(project)}
                  className="group flex flex-col rounded-xl border border-slate-200 bg-white hover:shadow-md transition-all overflow-hidden cursor-pointer"
                >
                  <div className="p-6 pb-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`size-12 rounded-lg ${color.bg} ${color.text} flex items-center justify-center mb-4 border ${color.border}`}>
                        <span className="material-symbols-outlined !text-2xl">{project.icon}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text} border ${status.border}`}>
                        <span className={`size-1.5 rounded-full ${status.dot}`} />
                        {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">{project.name}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2">{project.description}</p>
                  </div>
                  <div className="mt-auto px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="material-symbols-outlined !text-[16px]">schedule</span>
                      Updated {timeSince(project.updated_at)}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Create Card */}
            <div
              onClick={() => setShowCreate(true)}
              className="group flex flex-col rounded-xl border border-dashed border-slate-300 bg-slate-50/50 hover:border-primary/50 hover:bg-primary/5 transition-all overflow-hidden cursor-pointer items-center justify-center min-h-[220px]"
            >
              <div className="flex flex-col items-center justify-center text-center p-6">
                <div className="size-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined !text-2xl">add</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-700 group-hover:text-primary transition-colors">
                  Start from Template
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                  Choose from pre-built AI agent workflows.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right sidebar: activity */}
      <div className="w-full lg:w-[380px] shrink-0 p-8 lg:p-10 bg-white border-l border-slate-200">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-6">Recent Activity</h3>
        <div className="relative pl-3 border-l-2 border-slate-100 space-y-8">
          <div className="relative">
            <span className="absolute -left-[17px] top-1 flex size-3 rounded-full bg-emerald-500 ring-4 ring-white" />
            <div className="flex flex-col gap-1 pl-2">
              <p className="text-sm text-slate-900">
                <span className="font-semibold">System</span> is ready for new workflows.
              </p>
              <span className="text-xs text-slate-500">Just now</span>
            </div>
          </div>
          <div className="relative">
            <span className="absolute -left-[17px] top-1 flex size-3 rounded-full bg-primary ring-4 ring-white" />
            <div className="flex flex-col gap-1 pl-2">
              <p className="text-sm text-slate-900">
                Create your first <span className="font-semibold">AI Agent</span> to get started.
              </p>
              <span className="text-xs text-slate-500">Tip</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
