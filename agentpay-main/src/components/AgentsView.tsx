import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Key,
  RotateCw,
  Trash2,
  Eye,
  EyeOff,
  UserPlus,
  TrendingUp,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  AlertTriangle
} from 'lucide-react';
import { AIAgent } from '../types';
import { hasPermission } from '../lib/permissions';

interface AgentsViewProps {
  agents: AIAgent[];
  onRegisterAgent: (name: string, riskProfile: 'low' | 'medium' | 'high') => Promise<void>;
  onRotateKey: (id: string) => Promise<{ apiKey: string; secret: string } | null>;
  onUpdateAgent: (id: string, data: Partial<AIAgent>) => Promise<void>;
  onDeleteAgent: (id: string) => Promise<void>;
  userRole: string;
  emergencyKillSwitch?: boolean;
}

export default function AgentsView({
  agents,
  onRegisterAgent,
  onRotateKey,
  onUpdateAgent,
  onDeleteAgent,
  userRole,
  emergencyKillSwitch = false
}: AgentsViewProps) {
  const [showWizard, setShowWizard] = useState(false);
  const [agentName, setAgentName] = useState('');
  const [riskProfile, setRiskProfile] = useState<'low' | 'medium' | 'high'>('low');
  const [revealedKeys, setRevealedKeys] = useState<{ [id: string]: boolean }>({});
  const [revealedSecrets, setRevealedSecrets] = useState<{ [id: string]: boolean }>({});
  const [rotatedResult, setRotatedResult] = useState<{ [id: string]: { key: string; secret: string } }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleKeyReveal = (id: string) => {
    setRevealedKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSecretReveal = (id: string) => {
    setRevealedSecrets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Agent registrations are frozen.');
      return;
    }
    if (!agentName.trim()) return;
    setIsSubmitting(true);
    await onRegisterAgent(agentName, riskProfile);
    setIsSubmitting(false);
    setAgentName('');
    setRiskProfile('low');
    setShowWizard(false);
  };

  const handleRotate = async (id: string) => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Key rotations are frozen.');
      return;
    }
    if (!hasPermission(userRole, 'ROTATE_KEY')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to rotate keys.`);
      return;
    }
    const confirmRotate = window.confirm('Are you sure you want to rotate cryptographic keys? The previous key will be immediately revoked.');
    if (!confirmRotate) return;
    const creds = await onRotateKey(id);
    if (creds) {
      setRotatedResult(prev => ({
        ...prev,
        [id]: { key: creds.apiKey, secret: creds.secret }
      }));
    }
  };

  const handleStatusToggle = async (agent: AIAgent) => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Agent status toggling is disabled during shutdown.');
      return;
    }
    if (!hasPermission(userRole, 'TOGGLE_AGENT_STATUS')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to toggle agent status.`);
      return;
    }
    const newStatus = agent.status === 'active' ? 'inactive' : 'active';
    await onUpdateAgent(agent.id, { status: newStatus });
  };

  const handleDelete = async (id: string) => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Revoking agent signatures is disabled during shutdown.');
      return;
    }
    if (!hasPermission(userRole, 'DELETE_AGENT')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to delete AI agents.`);
      return;
    }
    const confirmDelete = window.confirm('Permanently delete this AI agent? All future signature validations from this node will fail.');
    if (confirmDelete) {
      await onDeleteAgent(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-tight">AI Agent Registries</h2>
          <p className="text-xs text-zinc-400">Govern access keys, rotating signatures, and threat parameters.</p>
        </div>
        {hasPermission(userRole, 'REGISTER_AGENT') && (
          <button
            onClick={() => !emergencyKillSwitch && setShowWizard(!showWizard)}
            disabled={emergencyKillSwitch}
            className={`text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all flex items-center space-x-1.5 self-start sm:self-center ${emergencyKillSwitch ? 'bg-zinc-800 text-zinc-500 border border-[#27272a] cursor-not-allowed opacity-50' : 'bg-blue-600 hover:bg-blue-500 cursor-pointer shadow-lg shadow-blue-900/10'}`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Register AI Agent</span>
          </button>
        )}
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">SYSTEM SHUTDOWN ACTIVE:</span> ALL CRYPTOGRAPHIC ROUTING SUSPENDED. All AI Agents are kept fully dormant (Disabled) and credentials cannot be modified.
          </div>
        </div>
      )}

      {/* Registration Wizard (Collapsible Form) */}
      {showWizard && !emergencyKillSwitch && (
        <div className="glass-card p-5 rounded-xl border border-blue-500/20 bg-blue-950/5 space-y-4 animate-fadeIn">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h3 className="text-sm font-semibold font-display text-white">Create New Firewall-Bound Agent Credentials</h3>
          </div>
          <form onSubmit={handleCreateAgent} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Agent Identity Name</label>
              <input
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="e.g. Procurement GPT-4o"
                className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Pre-set Risk Profile</label>
              <select
                value={riskProfile}
                onChange={(e: any) => setRiskProfile(e.target.value)}
                className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                <option value="low">LOW RISK (Frequent SaaS actions)</option>
                <option value="medium">MEDIUM RISK (General GPU allocation)</option>
                <option value="high">HIGH RISK (Experimental Sandboxes)</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg py-2 transition-all cursor-pointer"
              >
                {isSubmitting ? 'Provisioning...' : 'Generate Credentials'}
              </button>
              <button
                type="button"
                onClick={() => setShowWizard(false)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-3 py-2 rounded-lg transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
          <div className="text-[10px] font-mono text-zinc-500">
            Note: Every agent receives a unique SHA keypair. The firewall maintains the private secrets; the agent only requests authorization using JWT signature validations.
          </div>
        </div>
      )}

      {/* Agents Grid List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {agents.map((agent) => {
          const isKeyRevealed = revealedKeys[agent.id];
          const isSecretRevealed = revealedSecrets[agent.id];
          const rotation = rotatedResult[agent.id];

          return (
            <div
              key={agent.id}
              className={`glass-card p-5 rounded-xl border transition-all flex flex-col justify-between ${
                emergencyKillSwitch
                  ? 'border-red-950/20 bg-red-950/5 opacity-55'
                  : agent.status === 'active'
                  ? 'border-[#27272a] hover:border-blue-500/20'
                  : 'border-[#27272a]/60 opacity-60 bg-[#09090b]/20'
              }`}
            >
              {/* Header section */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-semibold font-display text-white">{agent.name}</h3>
                    <span className={`text-[8.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                      agent.riskProfile === 'low' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                      agent.riskProfile === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' :
                      'bg-red-500/10 text-red-400 border border-red-500/15'
                    }`}>
                      {agent.riskProfile} Risk
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500">AGENT ID: {agent.id}</span>
                </div>

                {/* Enable/Disable Toggle */}
                <button
                  onClick={() => hasPermission(userRole, 'TOGGLE_AGENT_STATUS') && handleStatusToggle(agent)}
                  disabled={emergencyKillSwitch || !hasPermission(userRole, 'TOGGLE_AGENT_STATUS')}
                  className={`transition-all ${emergencyKillSwitch || !hasPermission(userRole, 'TOGGLE_AGENT_STATUS') ? 'cursor-not-allowed opacity-50' : 'cursor-pointer text-zinc-500 hover:text-white'}`}
                >
                  {emergencyKillSwitch ? (
                    <div className="flex items-center space-x-1.5 text-red-500/80 font-bold">
                      <span className="text-[10.5px] font-mono font-bold uppercase">SHUTDOWN</span>
                      <ToggleLeft className="h-5 w-5 text-red-500/60" />
                    </div>
                  ) : agent.status === 'active' ? (
                    <div className="flex items-center space-x-1.5 text-blue-400">
                      <span className="text-[10.5px] font-mono font-bold uppercase">ACTIVE</span>
                      <ToggleRight className="h-5 w-5" />
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1.5 text-zinc-500">
                      <span className="text-[10.5px] font-mono font-bold uppercase">DISABLED</span>
                      <ToggleLeft className="h-5 w-5" />
                    </div>
                  )}
                </button>
              </div>

              {/* Stats telemetry */}
              <div className="grid grid-cols-3 gap-2 my-4 bg-[#09090b]/40 p-2.5 rounded-lg border border-[#27272a] text-center font-mono text-[10px]">
                <div>
                  <p className="text-zinc-500 uppercase text-[8px]">Enforced Txs</p>
                  <p className="font-bold text-white text-xs mt-0.5">{agent.txCount}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase text-[8px]">Secured Settled</p>
                  <p className="font-bold text-blue-400 text-xs mt-0.5">${agent.totalSpent.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase text-[8px]">Last Seen</p>
                  <p className="font-bold text-zinc-300 text-[9px] truncate mt-0.5" title={agent.lastSeen}>
                    {agent.lastSeen.includes('T') ? new Date(agent.lastSeen).toLocaleTimeString() : agent.lastSeen}
                  </p>
                </div>
              </div>

              {/* Cryptographic Secrets Panel */}
              <div className="space-y-2 border-t border-[#27272a]/60 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 flex items-center space-x-1 uppercase">
                    <Key className="h-3 w-3 text-blue-400" />
                    <span>Active Client API Key</span>
                  </span>
                  <button
                    onClick={() => toggleKeyReveal(agent.id)}
                    className="text-zinc-500 hover:text-white transition-all cursor-pointer"
                  >
                    {isKeyRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <div className="bg-[#09090b] px-2.5 py-1.5 rounded border border-[#27272a] text-[10.5px] font-mono flex items-center justify-between text-zinc-300 overflow-hidden select-all">
                  {isKeyRevealed ? (
                    <span className="truncate">{rotation ? rotation.key : agent.apiKey}</span>
                  ) : (
                    <span>••••••••••••••••••••••••••••••••</span>
                  )}
                </div>

                {/* Secret block */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Cryptographic API Secret</span>
                  <button
                    onClick={() => toggleSecretReveal(agent.id)}
                    className="text-zinc-500 hover:text-white transition-all cursor-pointer"
                  >
                    {isSecretRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                <div className="bg-[#09090b] px-2.5 py-1.5 rounded border border-[#27272a] text-[10.5px] font-mono text-zinc-300 overflow-hidden select-all">
                  {isSecretRevealed ? (
                    <span className="truncate">{rotation ? rotation.secret : agent.secret}</span>
                  ) : (
                    <span>••••••••••••••••••••••••••••••••••••••••</span>
                  )}
                </div>

                {rotation && (
                  <div className="bg-amber-500/10 text-amber-400 border border-amber-500/15 p-2 rounded text-[9.5px] font-mono leading-tight">
                    ⚠️ Key Rotation Completed. Copy your credentials now; they will be masked on reload.
                  </div>
                )}
              </div>

              {/* Danger operations */}
              <div className="flex items-center justify-between border-t border-[#27272a]/60 mt-4 pt-3">
                {hasPermission(userRole, 'ROTATE_KEY') ? (
                  <button
                    onClick={() => !emergencyKillSwitch && handleRotate(agent.id)}
                    disabled={emergencyKillSwitch}
                    className={`flex items-center space-x-1 text-[10.5px] font-semibold transition-all font-mono ${emergencyKillSwitch ? 'text-zinc-600 cursor-not-allowed' : 'text-amber-500 hover:text-amber-400 cursor-pointer'}`}
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Rotate Credentials</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-mono text-zinc-600">Rotation Restricted</span>
                )}

                {hasPermission(userRole, 'DELETE_AGENT') ? (
                  <button
                    onClick={() => !emergencyKillSwitch && handleDelete(agent.id)}
                    disabled={emergencyKillSwitch}
                    className={`flex items-center space-x-1 text-[10.5px] font-semibold transition-all font-mono ${emergencyKillSwitch ? 'text-zinc-600 cursor-not-allowed' : 'text-red-500 hover:text-red-400 cursor-pointer'}`}
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Revoke Signature</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-mono text-zinc-600">Revocation Restricted</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
