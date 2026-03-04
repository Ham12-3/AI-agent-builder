"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

interface KnowledgeSource {
  id: string;
  name: string;
  subtitle: string;
  type: string;
  status: "Synced" | "Processing" | "Error";
  lastUpdated: string;
  icon: string;
  iconBg: string;
  iconText: string;
}

const sources: KnowledgeSource[] = [
  {
    id: "1",
    name: "Company Handbook 2024",
    subtitle: "2.4 MB \u2022 Updated by Sarah",
    type: "Document",
    status: "Synced",
    lastUpdated: "2 hours ago",
    icon: "picture_as_pdf",
    iconBg: "bg-red-100",
    iconText: "text-red-600",
  },
  {
    id: "2",
    name: "Product FAQ Page",
    subtitle: "https://help.company.com/faq",
    type: "URL",
    status: "Synced",
    lastUpdated: "1 day ago",
    icon: "language",
    iconBg: "bg-blue-100",
    iconText: "text-blue-600",
  },
  {
    id: "3",
    name: "Customer Support Logs",
    subtitle: "PostgreSQL \u2022 Read Only",
    type: "Database",
    status: "Processing",
    lastUpdated: "Just now",
    icon: "database",
    iconBg: "bg-purple-100",
    iconText: "text-purple-600",
  },
  {
    id: "4",
    name: "Stripe API Docs v2",
    subtitle: "OpenAPI Spec",
    type: "API",
    status: "Error",
    lastUpdated: "3 days ago",
    icon: "api",
    iconBg: "bg-orange-100",
    iconText: "text-orange-600",
  },
  {
    id: "5",
    name: "Marketing Assets 2024",
    subtitle: "12 Files \u2022 Google Drive",
    type: "Folder",
    status: "Synced",
    lastUpdated: "1 week ago",
    icon: "folder",
    iconBg: "bg-indigo-100",
    iconText: "text-indigo-600",
  },
];

const sidebarLinks = [
  { icon: "folder_open", label: "All Sources", active: true },
  { icon: "description", label: "Documents", active: false },
  { icon: "link", label: "URLs", active: false },
  { icon: "database", label: "Databases", active: false },
  { icon: "api", label: "APIs", active: false },
];

const collections = [
  { icon: "folder", label: "HR Policies", color: "text-amber-500" },
  { icon: "folder", label: "Product Docs", color: "text-emerald-500" },
  { icon: "folder", label: "Marketing Assets", color: "text-purple-500" },
];

const statusColors: Record<string, { dot: string; text: string }> = {
  Synced: { dot: "bg-emerald-500", text: "text-slate-900" },
  Processing: { dot: "bg-amber-500 animate-pulse", text: "text-slate-900" },
  Error: { dot: "bg-red-500", text: "text-slate-900" },
};

export default function KnowledgePage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSources = sources.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 overflow-y-auto">
        <div className="p-6 flex flex-col gap-6">
          {/* Data Sources */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-neutral-custom uppercase tracking-wider mb-2 px-3">
              Data Sources
            </h3>
            {sidebarLinks.map((link) => (
              <a
                key={link.label}
                href="#"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  link.active
                    ? "bg-primary/10 text-primary"
                    : "text-neutral-custom hover:bg-slate-50"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {link.icon}
                </span>
                <span
                  className={`text-sm ${
                    link.active ? "font-semibold" : "font-medium"
                  }`}
                >
                  {link.label}
                </span>
              </a>
            ))}
          </div>

          <div className="h-px bg-slate-200 w-full" />

          {/* Collections */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-3 mb-2">
              <h3 className="text-xs font-bold text-neutral-custom uppercase tracking-wider">
                Collections
              </h3>
              <button className="text-neutral-custom hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-[16px]">
                  add
                </span>
              </button>
            </div>
            {collections.map((col) => (
              <a
                key={col.label}
                href="#"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-neutral-custom hover:bg-slate-50 transition-colors group"
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${col.color}`}
                >
                  {col.icon}
                </span>
                <span className="text-sm font-medium group-hover:text-slate-900">
                  {col.label}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Storage Usage */}
        <div className="mt-auto p-6 border-t border-slate-200">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-primary text-xl">
                rocket_launch
              </span>
              <h4 className="font-bold text-sm text-slate-900">
                Storage Usage
              </h4>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
              <div
                className="bg-primary h-1.5 rounded-full"
                style={{ width: "45%" }}
              />
            </div>
            <p className="text-xs text-neutral-custom">
              4.5 GB of 10 GB used
            </p>
            <button className="mt-3 text-xs font-bold text-primary hover:text-primary-dark transition-colors">
              Upgrade Plan
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-background-light">
        {/* Page Header */}
        <div className="flex flex-col gap-6 px-8 py-6 shrink-0">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-slate-900 text-3xl font-bold tracking-tight">
                Knowledge Base
              </h1>
              <p className="text-neutral-custom text-sm">
                Manage the data sources your AI agents use to generate accurate
                responses.
              </p>
            </div>
            <button className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white rounded-lg h-10 px-5 text-sm font-bold shadow-lg shadow-primary/25 transition-all active:scale-95">
              <span className="material-symbols-outlined text-[20px]">
                add_circle
              </span>
              <span>Add Source</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex gap-4 items-center w-full">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-neutral-custom group-focus-within:text-primary transition-colors">
                  search
                </span>
              </div>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 py-2.5 border-none rounded-xl bg-white text-slate-900 placeholder-neutral-custom focus:ring-2 focus:ring-primary/50 shadow-sm h-11"
                placeholder="Search documents, URLs, or databases..."
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl text-slate-900 hover:bg-gray-50 transition-colors shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-neutral-custom">
                filter_list
              </span>
              <span className="text-sm font-medium">Filter</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl text-slate-900 hover:bg-gray-50 transition-colors shadow-sm">
              <span className="material-symbols-outlined text-[20px] text-neutral-custom">
                sort
              </span>
              <span className="text-sm font-medium">Sort</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 px-8 pb-8 overflow-hidden">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-full flex flex-col overflow-hidden">
            <div className="overflow-auto flex-1 w-full">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/50 sticky top-0 z-10 backdrop-blur-sm">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-custom uppercase tracking-wider w-[40%]">
                      Source Name
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-custom uppercase tracking-wider w-[15%]">
                      Type
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-custom uppercase tracking-wider w-[15%]">
                      Status
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-custom uppercase tracking-wider w-[20%]">
                      Last Updated
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold text-neutral-custom uppercase tracking-wider text-right w-[10%]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSources.map((source) => {
                    const statusStyle = statusColors[source.status];
                    return (
                      <tr
                        key={source.id}
                        className="group hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className={`size-10 rounded-lg ${source.iconBg} flex items-center justify-center ${source.iconText} shrink-0`}
                            >
                              <span className="material-symbols-outlined">
                                {source.icon}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-900">
                                {source.name}
                              </span>
                              <span className="text-xs text-neutral-custom">
                                {source.subtitle}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                            {source.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <div
                              className={`size-2 rounded-full ${statusStyle.dot}`}
                            />
                            <span
                              className={`text-sm font-medium ${statusStyle.text}`}
                            >
                              {source.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-custom">
                          {source.lastUpdated}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {source.status === "Error" ? (
                            <button className="text-primary hover:text-primary-dark font-semibold text-xs border border-primary/20 bg-primary/5 px-2 py-1 rounded">
                              Retry
                            </button>
                          ) : (
                            <button className="text-neutral-custom hover:text-primary p-2 rounded-full hover:bg-gray-100 transition-colors">
                              <span className="material-symbols-outlined">
                                more_vert
                              </span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="bg-white px-6 py-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm text-neutral-custom">
                Showing{" "}
                <span className="font-medium text-slate-900">1</span> to{" "}
                <span className="font-medium text-slate-900">
                  {filteredSources.length}
                </span>{" "}
                of{" "}
                <span className="font-medium text-slate-900">12</span>{" "}
                results
              </span>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1 rounded-md border border-slate-200 text-neutral-custom text-sm hover:bg-gray-50 disabled:opacity-50"
                  disabled
                >
                  Previous
                </button>
                <button className="px-3 py-1 rounded-md border border-slate-200 text-slate-900 text-sm hover:bg-gray-50">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
