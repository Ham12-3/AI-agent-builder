"use client";

const categories = [
  {
    name: "Triggers",
    nodes: [
      { type: "manual_trigger", label: "Manual Trigger", desc: "Start manually", icon: "play_circle", color: "bg-orange-100 text-orange-600" },
    ],
  },
  {
    name: "AI & ML",
    nodes: [
      { type: "llm", label: "LLM Node", desc: "Generate text with AI", icon: "smart_toy", color: "bg-blue-100 text-blue-600" },
    ],
  },
  {
    name: "Logic",
    nodes: [
      { type: "condition", label: "Condition", desc: "Branch on expression", icon: "call_split", color: "bg-purple-100 text-purple-600" },
      { type: "code", label: "Code Node", desc: "Run custom code", icon: "code", color: "bg-emerald-100 text-emerald-600" },
    ],
  },
  {
    name: "Actions",
    nodes: [
      { type: "http_request", label: "HTTP Request", desc: "Call external APIs", icon: "api", color: "bg-amber-50 text-amber-600" },
      { type: "output", label: "Output", desc: "Final result", icon: "output", color: "bg-rose-100 text-rose-600" },
    ],
  },
];

export function NodePalette() {
  const onDragStart = (event: React.DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData("application/agentflow-type", nodeType);
    event.dataTransfer.setData("application/agentflow-label", label);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="w-64 flex flex-col border-r border-slate-200 bg-white shrink-0 z-10 shadow-[2px_0_8px_-4px_rgba(0,0,0,0.1)]">
      <div className="p-4 border-b border-slate-200">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-slate-400 text-[20px]">search</span>
          <input
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:border-primary focus:bg-white focus:ring-0 rounded-lg text-sm transition-all placeholder:text-slate-500"
            placeholder="Search nodes..."
            type="text"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {categories.map((cat) => (
          <div key={cat.name}>
            <button className="flex items-center justify-between w-full px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              <span>{cat.name}</span>
              <span className="material-symbols-outlined text-[18px]">expand_more</span>
            </button>
            <div className="space-y-2">
              {cat.nodes.map((node) => (
                <div
                  key={node.type}
                  draggable
                  onDragStart={(e) => onDragStart(e, node.type, node.label)}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-white cursor-grab hover:border-primary/50 hover:shadow-sm transition-all shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                >
                  <div className={`flex items-center justify-center w-8 h-8 rounded-md ${node.color}`}>
                    <span className="material-symbols-outlined text-[20px]">{node.icon}</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-800">{node.label}</h3>
                    <p className="text-[11px] text-slate-500">{node.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
