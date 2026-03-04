"use client";

import { useAuthStore } from "@/store/auth-store";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Settings", href: "/settings" },
];

export function AppHeader() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 bg-white px-10 py-3 sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link href="/dashboard" className="flex items-center gap-4 text-slate-900">
          <div className="size-6 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined !text-2xl">smart_toy</span>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-tight">AgentFlow</h2>
        </Link>
      </div>
      <div className="flex items-center gap-8">
        <nav className="flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                pathname === item.href
                  ? "text-primary text-sm font-semibold leading-normal border-b-2 border-primary py-4 -mb-4"
                  : "text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium leading-normal py-4"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <button className="text-slate-500 hover:text-slate-900 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button
            onClick={handleLogout}
            className="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm"
            title="Logout"
          >
            {user?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
          </button>
        </div>
      </div>
    </header>
  );
}
