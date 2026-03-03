"use client";

import { useState, useEffect } from "react";
import { useWorkflowStore, Outcome } from "@/store/workflow-store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const sectionIcons: Record<string, { icon: string; label: string }> = {
  purpose: { icon: "ads_click", label: "Purpose" },
  behavior: { icon: "settings", label: "Behavior" },
  rules: { icon: "verified_user", label: "Rules" },
  resources: { icon: "dataset", label: "Resources" },
};

const outcomeColorStyles: Record<
  string,
  { bg: string; text: string; iconBg: string }
> = {
  emerald: {
    bg: "bg-emerald-100",
    text: "text-emerald-600",
    iconBg: "bg-emerald-100",
  },
  red: { bg: "bg-red-100", text: "text-red-600", iconBg: "bg-red-100" },
  yellow: {
    bg: "bg-yellow-100",
    text: "text-yellow-600",
    iconBg: "bg-yellow-100",
  },
  blue: { bg: "bg-blue-100", text: "text-blue-600", iconBg: "bg-blue-100" },
  purple: {
    bg: "bg-purple-100",
    text: "text-purple-600",
    iconBg: "bg-purple-100",
  },
};

export function ConfigPanel() {
  const { sidebarOpen, setSidebarOpen, getSelectedNode, updateNodeData, addOutcome } =
    useWorkflowStore();
  const selectedNode = getSelectedNode();

  const [activeSection, setActiveSection] = useState("purpose");
  const [activeTab, setActiveTab] = useState<"settings" | "advanced">(
    "settings"
  );
  const [stepName, setStepName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (selectedNode) {
      setStepName(selectedNode.data.stepName || selectedNode.data.label);
      setDescription(selectedNode.data.description);
    }
  }, [selectedNode]);

  if (!sidebarOpen || !selectedNode) return null;

  const handleSave = () => {
    if (selectedNode) {
      updateNodeData(selectedNode.id, {
        label: stepName,
        stepName: stepName,
        description: description,
      });
    }
  };

  const handleAddOutcome = () => {
    if (selectedNode) {
      const colors: Outcome["color"][] = [
        "emerald",
        "red",
        "yellow",
        "blue",
        "purple",
      ];
      const newOutcome: Outcome = {
        id: `o-${Date.now()}`,
        label: "New Outcome",
        description: "Describe this outcome",
        color: colors[Math.floor(Math.random() * colors.length)],
        icon: "arrow_forward",
      };
      addOutcome(selectedNode.id, newOutcome);
    }
  };

  return (
    <aside className="w-[400px] bg-white border-l border-slate-200 flex flex-col shadow-xl z-20 shrink-0">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-start">
        <div>
          <h1 className="text-slate-900 text-lg font-bold leading-tight">
            Configure Step
          </h1>
          <p className="text-slate-500 text-sm mt-1">Edit node details</p>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="text-slate-400 hover:text-slate-600"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex px-5 pt-4 gap-2">
        <button
          onClick={() => setActiveTab("settings")}
          className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "settings"
              ? "text-primary border-primary"
              : "text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Settings
        </button>
        <button
          onClick={() => setActiveTab("advanced")}
          className={`flex-1 pb-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "advanced"
              ? "text-primary border-primary"
              : "text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Advanced
        </button>
      </div>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
        {activeTab === "settings" ? (
          <>
            {/* Section Navigation */}
            <div className="flex flex-col gap-1 mb-6">
              {Object.entries(sectionIcons).map(([key, { icon, label }]) => (
                <button
                  key={key}
                  onClick={() => setActiveSection(key)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    activeSection === key
                      ? "bg-slate-100 text-slate-900"
                      : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      activeSection === key
                        ? "text-slate-700"
                        : "text-slate-500"
                    }`}
                  >
                    {icon}
                  </span>
                  <span
                    className={`text-sm ${
                      activeSection === key ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              ))}
            </div>

            <hr className="border-slate-100 mb-6" />

            {/* Input Fields */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label className="text-slate-900 text-sm font-semibold">
                  Step Name
                </Label>
                <Input
                  value={stepName}
                  onChange={(e) => setStepName(e.target.value)}
                  className="rounded-lg border-slate-200 bg-white text-slate-900 focus:ring-primary focus:border-primary h-11"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-slate-900 text-sm font-semibold">
                  Description
                </Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-lg border-slate-200 bg-white text-slate-900 focus:ring-primary focus:border-primary min-h-[100px] resize-none"
                />
              </div>
            </div>

            <hr className="border-slate-100 my-6" />

            {/* Outcomes */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-900 text-sm font-semibold">
                  Outcomes
                </span>
                <button
                  onClick={handleAddOutcome}
                  className="text-primary text-xs font-bold hover:underline"
                >
                  + Add Outcome
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {(selectedNode.data.outcomes || []).map((outcome) => {
                  const colors =
                    outcomeColorStyles[outcome.color] ||
                    outcomeColorStyles.blue;
                  return (
                    <div
                      key={outcome.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full ${colors.iconBg} flex items-center justify-center ${colors.text}`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {outcome.icon}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {outcome.label}
                          </p>
                          <p className="text-xs text-slate-500">
                            {outcome.description}
                          </p>
                        </div>
                      </div>
                      <button className="text-slate-400 hover:text-slate-600">
                        <span className="material-symbols-outlined text-[18px]">
                          edit
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="text-sm text-slate-500 text-center py-8">
            Advanced settings coming soon.
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-5 border-t border-slate-200 bg-slate-50">
        <Button
          onClick={handleSave}
          className="w-full h-11 bg-primary text-white font-bold shadow-md hover:bg-primary-dark"
        >
          Save Changes
        </Button>
      </div>
    </aside>
  );
}
