"use client";

const stats = [
  { label: "Total Conversations", value: "12,847", change: "+12.5%", icon: "chat", color: "text-blue-600 bg-blue-100" },
  { label: "Resolution Rate", value: "94.2%", change: "+2.1%", icon: "check_circle", color: "text-emerald-600 bg-emerald-100" },
  { label: "Avg. Response Time", value: "1.2s", change: "-0.3s", icon: "schedule", color: "text-purple-600 bg-purple-100" },
  { label: "Customer Satisfaction", value: "4.8/5", change: "+0.2", icon: "sentiment_satisfied", color: "text-yellow-600 bg-yellow-100" },
];

const recentActivity = [
  { agent: "Customer Support Agent", event: "Resolved ticket #4521", time: "2 min ago" },
  { agent: "Sales Qualification Bot", event: "Qualified lead: Acme Corp", time: "5 min ago" },
  { agent: "IT Helpdesk Agent", event: "Created ticket for password reset", time: "12 min ago" },
  { agent: "Customer Support Agent", event: "Escalated to human agent", time: "18 min ago" },
  { agent: "Sales Qualification Bot", event: "Scheduled demo with prospect", time: "25 min ago" },
];

export default function AnalyticsPage() {
  return (
    <div className="flex-1 overflow-auto bg-background-light">
      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="mb-8">
          <h1 className="text-slate-900 text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-neutral-custom text-sm mt-1">Monitor the performance of your AI agents.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`size-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-[20px]">{stat.icon}</span>
                </div>
                <span className="text-xs font-medium text-emerald-600">{stat.change}</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-neutral-custom mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Chart placeholder */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Conversations Over Time</h2>
          <div className="h-48 flex items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <div className="text-center">
              <span className="material-symbols-outlined text-slate-400 text-[32px] mb-2">bar_chart</span>
              <p className="text-sm text-neutral-custom">Chart visualization</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Recent Activity</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.map((activity, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-900">{activity.event}</p>
                  <p className="text-xs text-neutral-custom mt-0.5">{activity.agent}</p>
                </div>
                <span className="text-xs text-neutral-custom whitespace-nowrap">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
