"use client";

const agents = [
  {
    id: "1",
    name: "Customer Support Agent",
    description: "Handles incoming support tickets and routes to appropriate teams",
    status: "Active",
    conversations: 1247,
    icon: "support_agent",
    color: "bg-blue-100 text-blue-600",
  },
  {
    id: "2",
    name: "Sales Qualification Bot",
    description: "Qualifies leads through conversational intake forms",
    status: "Active",
    conversations: 856,
    icon: "trending_up",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    id: "3",
    name: "Onboarding Assistant",
    description: "Guides new employees through HR onboarding process",
    status: "Draft",
    conversations: 0,
    icon: "school",
    color: "bg-purple-100 text-purple-600",
  },
  {
    id: "4",
    name: "IT Helpdesk Agent",
    description: "Troubleshoots common IT issues and creates tickets",
    status: "Active",
    conversations: 432,
    icon: "computer",
    color: "bg-orange-100 text-orange-600",
  },
];

export default function AgentsPage() {
  return (
    <div className="flex-1 overflow-auto bg-background-light">
      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-slate-900 text-3xl font-bold tracking-tight">Agents</h1>
            <p className="text-neutral-custom text-sm mt-1">
              Manage your AI agents and their configurations.
            </p>
          </div>
          <button className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white rounded-lg h-10 px-5 text-sm font-bold shadow-lg shadow-primary/25 transition-all active:scale-95">
            <span className="material-symbols-outlined text-[20px]">add</span>
            <span>Create Agent</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start gap-4">
                <div className={`size-12 rounded-xl ${agent.color} flex items-center justify-center shrink-0`}>
                  <span className="material-symbols-outlined text-[24px]">{agent.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{agent.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        agent.status === "Active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {agent.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-custom leading-relaxed mb-3">{agent.description}</p>
                  <div className="flex items-center gap-1 text-xs text-neutral-custom">
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    <span>{agent.conversations.toLocaleString()} conversations</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
