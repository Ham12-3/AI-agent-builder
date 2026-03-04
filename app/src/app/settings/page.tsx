"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { AppHeader } from "@/components/layout/app-header";

export default function SettingsPage() {
  const router = useRouter();
  const { user, initialized, checkAuth } = useAuthStore();

  useEffect(() => { checkAuth(); }, [checkAuth]);
  useEffect(() => { if (initialized && !user) router.replace("/login"); }, [user, initialized, router]);

  if (!initialized || !user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full p-8">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">Email</label>
            <input
              readOnly
              value={user.email}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm bg-slate-50 text-slate-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1">Name</label>
            <input
              readOnly
              value={user.full_name}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm bg-slate-50 text-slate-500"
            />
          </div>
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">API Keys</h3>
            <p className="text-sm text-slate-500">Configure API keys in the workflow node settings or in the backend .env file.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
