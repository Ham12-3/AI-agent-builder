"use client";

const integrations = [
  { name: "Slack", description: "Send notifications and receive commands", icon: "chat", connected: true, color: "bg-purple-100 text-purple-600" },
  { name: "Salesforce", description: "Sync CRM data and update records", icon: "cloud", connected: true, color: "bg-blue-100 text-blue-600" },
  { name: "Zendesk", description: "Create and manage support tickets", icon: "confirmation_number", connected: false, color: "bg-emerald-100 text-emerald-600" },
  { name: "Twilio", description: "Voice and SMS communication", icon: "phone_in_talk", connected: true, color: "bg-red-100 text-red-600" },
  { name: "Google Drive", description: "Access and manage documents", icon: "folder", connected: false, color: "bg-yellow-100 text-yellow-700" },
  { name: "Zapier", description: "Connect with 5000+ apps", icon: "bolt", connected: false, color: "bg-orange-100 text-orange-600" },
];

export default function IntegrationsPage() {
  return (
    <div className="flex-1 overflow-auto bg-background-light">
      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-slate-900 text-3xl font-bold tracking-tight">Integrations</h1>
            <p className="text-neutral-custom text-sm mt-1">Connect your AI agents with external services and tools.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integrations.map((integration) => (
            <div key={integration.name} className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className={`size-12 rounded-xl ${integration.color} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-[24px]">{integration.icon}</span>
                </div>
                {integration.connected ? (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-700">Connected</span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-600">Not Connected</span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">{integration.name}</h3>
              <p className="text-xs text-neutral-custom mb-4">{integration.description}</p>
              <button
                className={`w-full text-sm font-semibold py-2 rounded-lg transition-colors ${
                  integration.connected
                    ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    : "bg-primary text-white hover:bg-primary-dark"
                }`}
              >
                {integration.connected ? "Configure" : "Connect"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
