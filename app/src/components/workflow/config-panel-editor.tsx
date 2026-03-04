"use client";

import { Node } from "reactflow";

interface ConfigPanelProps {
  node: Node | null;
  onUpdate: (nodeId: string, data: any) => void;
  onClose: () => void;
}

export function ConfigPanelEditor({ node, onUpdate, onClose }: ConfigPanelProps) {
  if (!node) return null;

  const config = node.data?.config || {};
  const nodeType = node.data?.type || node.type;

  const updateConfig = (key: string, value: any) => {
    onUpdate(node.id, {
      ...node.data,
      config: { ...config, [key]: value },
    });
  };

  const updateLabel = (label: string) => {
    onUpdate(node.id, { ...node.data, label });
  };

  return (
    <aside className="w-80 flex flex-col border-l border-slate-200 bg-white shrink-0 z-10 shadow-[-2px_0_8px_-4px_rgba(0,0,0,0.1)]">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
          Node Configuration
        </h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Node Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Node Name</label>
          <input
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            type="text"
            value={node.data?.label || ""}
            onChange={(e) => updateLabel(e.target.value)}
          />
        </div>

        {/* LLM Config */}
        {nodeType === "llm" && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">AI Provider</label>
              <div className="flex p-1 bg-slate-100 rounded-lg">
                <button className="flex-1 py-1.5 px-3 text-sm font-medium bg-white text-slate-800 rounded-md shadow-sm border border-slate-200">OpenAI</button>
                <button className="flex-1 py-1.5 px-3 text-sm font-medium text-slate-500">Anthropic</button>
                <button className="flex-1 py-1.5 px-3 text-sm font-medium text-slate-500">Local</button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
              <select
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary"
                value={config.model || "gpt-3.5-turbo"}
                onChange={(e) => updateConfig("model", e.target.value)}
              >
                <option value="gpt-4-turbo-preview">gpt-4-turbo-preview</option>
                <option value="gpt-4">gpt-4</option>
                <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">API Key (optional override)</label>
              <input
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary font-mono"
                type="password"
                placeholder="Uses env default if empty"
                value={config.api_key || ""}
                onChange={(e) => updateConfig("api_key", e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">Temperature</label>
                <span className="text-xs text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                  {config.temperature ?? 0.7}
                </span>
              </div>
              <input
                className="w-full accent-primary h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                type="range"
                min="0"
                max="100"
                value={(config.temperature ?? 0.7) * 100}
                onChange={(e) => updateConfig("temperature", parseInt(e.target.value) / 100)}
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 uppercase">
                <span>Precise</span>
                <span>Creative</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">System Prompt</label>
              <textarea
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
                rows={4}
                value={config.system_prompt || ""}
                onChange={(e) => updateConfig("system_prompt", e.target.value)}
                placeholder="You are a helpful assistant..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prompt Template</label>
              <textarea
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
                rows={3}
                value={config.prompt_template || ""}
                onChange={(e) => updateConfig("prompt_template", e.target.value)}
                placeholder="Use {{variable}} for inputs"
              />
            </div>
          </>
        )}

        {/* HTTP Request Config */}
        {nodeType === "http_request" && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
              <select
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary"
                value={config.method || "GET"}
                onChange={(e) => updateConfig("method", e.target.value)}
              >
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>PATCH</option>
                <option>DELETE</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">URL</label>
              <input
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary font-mono"
                value={config.url || ""}
                onChange={(e) => updateConfig("url", e.target.value)}
                placeholder="https://api.example.com/data"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Headers (JSON)</label>
              <textarea
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
                rows={3}
                value={typeof config.headers === "object" ? JSON.stringify(config.headers, null, 2) : config.headers || ""}
                onChange={(e) => {
                  try { updateConfig("headers", JSON.parse(e.target.value)); } catch { updateConfig("headers", e.target.value); }
                }}
                placeholder='{"Content-Type": "application/json"}'
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Body</label>
              <textarea
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
                rows={4}
                value={config.body || ""}
                onChange={(e) => updateConfig("body", e.target.value)}
                placeholder='{"key": "value"}'
              />
            </div>
          </>
        )}

        {/* Condition Config */}
        {nodeType === "condition" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Expression</label>
            <textarea
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
              rows={3}
              value={config.expression || ""}
              onChange={(e) => updateConfig("expression", e.target.value)}
              placeholder="status_code == 200"
            />
            <p className="text-xs text-slate-400 mt-1">True branch (green) / False branch (red)</p>
          </div>
        )}

        {/* Code Config */}
        {nodeType === "code" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Python Code</label>
            <textarea
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none font-mono text-xs"
              rows={8}
              value={config.code || ""}
              onChange={(e) => updateConfig("code", e.target.value)}
              placeholder={'# input_data is available\nresult = {"processed": True}'}
            />
            <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">warning</span>
              TODO: Sandbox - currently runs unsandboxed
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
