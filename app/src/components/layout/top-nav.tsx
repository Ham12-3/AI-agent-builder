"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navTabs = [
  { label: "Agents", href: "/agents" },
  { label: "Workflows", href: "/workflows" },
  { label: "Knowledge", href: "/knowledge" },
  { label: "Integrations", href: "/integrations" },
  { label: "Analytics", href: "/analytics" },
  { label: "Test", href: "/test" },
];

export function TopNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/workflows" && pathname === "/") return true;
    return pathname.startsWith(href);
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 bg-white px-6 py-3 z-20 shadow-sm shrink-0">
      <div className="flex items-center gap-4">
        <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
          <span className="material-symbols-outlined">smart_toy</span>
        </div>
        <h2 className="text-slate-900 text-lg font-bold leading-tight tracking-[-0.015em]">
          AI Agent Builder
        </h2>
      </div>

      <div className="flex flex-1 justify-center">
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {navTabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "px-4 py-1.5 rounded text-sm font-medium transition-colors",
                isActive(tab.href)
                  ? "text-slate-900 bg-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex gap-3">
        <button className="flex items-center justify-center rounded-lg h-9 px-4 bg-slate-100 text-slate-900 hover:bg-slate-200 text-sm font-bold transition-colors">
          Share
        </button>
        <button className="flex items-center justify-center rounded-lg h-9 px-4 bg-primary text-white hover:bg-primary-dark text-sm font-bold transition-colors shadow-sm shadow-blue-200">
          Publish
        </button>
      </div>
    </header>
  );
}
