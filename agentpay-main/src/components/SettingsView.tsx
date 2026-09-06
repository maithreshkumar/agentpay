import React, { useState } from 'react';
import {
  Sliders,
  Shield,
  ShieldAlert,
  Save,
  CheckCircle,
  Clock,
  AlertTriangle,
  Mail,
  Webhook,
  DollarSign,
  Info
} from 'lucide-react';
import { SystemSettings } from '../types';
import { hasPermission } from '../lib/permissions';

interface SettingsViewProps {
  settings: SystemSettings;
  onUpdateSettings: (data: Partial<SystemSettings>) => Promise<void>;
  userRole: string;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  userRole
}: SettingsViewProps) {
  const [orgName, setOrgName] = useState(settings.organizationName);
  const [simulationMode, setSimulationMode] = useState(settings.simulationMode);
  const [killSwitch, setKillSwitch] = useState(settings.emergencyKillSwitch);
  const [email, setEmail] = useState(settings.notifyEmail || '');
  const [webhook, setWebhook] = useState(settings.webhookUrl || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission(userRole, 'MODIFY_SETTINGS')) {
      alert(`RBAC Violation: Your role '${userRole}' does not have permission to modify system settings.`);
      return;
    }

    setIsSubmitting(true);
    setSaved(false);

    await onUpdateSettings({
      organizationName: orgName,
      simulationMode,
      emergencyKillSwitch: killSwitch,
      notifyEmail: email,
      webhookUrl: webhook
    });

    setIsSubmitting(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">System Settings</h2>
        <p className="text-xs text-zinc-400">Govern global observe status, set system alerts, and configure webhook integrations.</p>
      </div>

      {!hasPermission(userRole, 'MODIFY_SETTINGS') && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs p-3.5 rounded-lg flex items-start space-x-2.5 font-mono">
          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <div>
            <strong>RBAC Settings Blocked:</strong> Your current selected active role is <span className="font-bold underline">{userRole}</span>.
            You do not possess security operator modify certificates. Toggle your active role to <span className="font-bold text-white underline">Administrator</span> in the sidebar to configure global variables.
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Core Configuration settings */}
          <div className="glass-card p-6 rounded-xl border border-[#27272a] space-y-5">
            <h3 className="text-sm font-semibold font-display text-white flex items-center space-x-1.5 border-b border-[#27272a] pb-2.5">
              <Sliders className="h-4 w-4 text-blue-400" />
              <span>Global Firewall Rules Matrix</span>
            </h3>

            {/* Org input */}
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1.5 uppercase">Organization Context Authority</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                disabled={!hasPermission(userRole, 'MODIFY_SETTINGS')}
                className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            {/* Simulation/Observe Toggle Card */}
            <div className="p-4 rounded-xl bg-zinc-900/40 border border-[#27272a] flex items-start justify-between space-x-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase font-mono">Observe-Only Simulation Mode</h4>
                <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans">
                  When enabled, the firewall scores risks and evaluates policies but **never blocks** transactions. All compliance violations are logged as 'Observe Only' for weekly SIEM analysis reports. Use this mode to gain confidence before deploying strict enforcement.
                </p>
              </div>

              <div className="flex-shrink-0">
                <button
                  type="button"
                  onClick={() => hasPermission(userRole, 'MODIFY_SETTINGS') && setSimulationMode(!simulationMode)}
                  disabled={!hasPermission(userRole, 'MODIFY_SETTINGS')}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    simulationMode ? 'bg-amber-500' : 'bg-zinc-800'
                  } ${!hasPermission(userRole, 'MODIFY_SETTINGS') ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      simulationMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Emergency Kill Switch Card */}
            <div className="p-4 rounded-xl bg-red-950/10 border border-red-500/20 flex items-start justify-between space-x-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-red-400 uppercase font-mono flex items-center space-x-1">
                  <ShieldAlert className="h-4 w-4" />
                  <span>EMERGENCY SYSTEM KILL-SWITCH</span>
                </h4>
                <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans">
                  Instantly aborts and blocks every incoming transaction from all connected AI agents, bypassing all policy checks. Engaging this locks down organizational API keys and drops connection routing immediately to secure vaults.
                </p>
              </div>

              <div className="flex-shrink-0">
                <button
                  type="button"
                  onClick={() => hasPermission(userRole, 'MODIFY_SETTINGS') && setKillSwitch(!killSwitch)}
                  disabled={!hasPermission(userRole, 'MODIFY_SETTINGS')}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    killSwitch ? 'bg-red-600' : 'bg-zinc-800'
                  } ${!hasPermission(userRole, 'MODIFY_SETTINGS') ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      killSwitch ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Webhook & Notification Integrations */}
          <div className="glass-card p-6 rounded-xl border border-[#27272a] space-y-4">
            <h3 className="text-sm font-semibold font-display text-white flex items-center space-x-1.5 border-b border-[#27272a] pb-2.5">
              <Webhook className="h-4 w-4 text-blue-400" />
              <span>Real-time Integrations &amp; Webhooks</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Slack/Discord Webhook URL</label>
                <input
                  type="text"
                  value={webhook}
                  onChange={(e) => setWebhook(e.target.value)}
                  disabled={!hasPermission(userRole, 'MODIFY_SETTINGS')}
                  placeholder="https://hooks.slack.com/services/..."
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Security Operator Notification Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!hasPermission(userRole, 'MODIFY_SETTINGS')}
                  placeholder="operator@company.com"
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Form operations */}
          <div className="flex items-center space-x-3">
            <button
              type="submit"
              disabled={isSubmitting || !hasPermission(userRole, 'MODIFY_SETTINGS')}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer shadow-lg shadow-blue-950/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              <span>{isSubmitting ? 'Securing Settings...' : 'Commit System Settings'}</span>
            </button>

            {saved && (
              <span className="text-[10.5px] font-mono text-blue-400 flex items-center space-x-1">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>Configurations saved and audited.</span>
              </span>
            )}
          </div>
        </div>

        {/* Connected Settlement Connector status */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-5 rounded-xl border border-[#27272a] space-y-4">
            <h3 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider flex items-center space-x-1">
              <DollarSign className="h-4 w-4 text-blue-400" />
              <span>Vault Settlements Connectors</span>
            </h3>

            <div className="space-y-3 text-[11px] font-mono leading-relaxed">
              {/* Connector 1 */}
              <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Mock Sandbox Connector</span>
                  <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1 py-0.2 rounded font-bold uppercase border border-blue-500/15">
                    ACTIVE
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400">Local sandbox vault. Simulates instant settlement ledger outputs.</p>
              </div>

              {/* Connector 2 */}
              <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] opacity-50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-400">Stripe Gateway (Production)</span>
                  <span className="text-[8px] bg-zinc-800 text-zinc-500 px-1 py-0.2 rounded font-bold uppercase">
                    DISCONNECTED
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500">Requires production API secrets setup to bind routing.</p>
              </div>

              {/* Connector 3 */}
              <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] opacity-50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-400">UPI/Razorpay Gateway</span>
                  <span className="text-[8px] bg-zinc-800 text-zinc-500 px-1 py-0.2 rounded font-bold uppercase">
                    DISCONNECTED
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500">Unified Payments Interface instant bank settlement routing.</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
