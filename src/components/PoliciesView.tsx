import React, { useState } from 'react';
import {
  Sliders,
  Shield,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Clock,
  Globe,
  SlidersHorizontal,
  X,
  PlusCircle
} from 'lucide-react';
import { Policy } from '../types';
import { hasPermission } from '../lib/permissions';

interface PoliciesViewProps {
  policies: Policy[];
  onCreatePolicy: (data: Partial<Policy>) => Promise<void>;
  onUpdatePolicy: (id: string, data: Partial<Policy>) => Promise<void>;
  onDeletePolicy: (id: string) => Promise<void>;
  userRole: string;
  emergencyKillSwitch?: boolean;
}

export default function PoliciesView({
  policies,
  onCreatePolicy,
  onUpdatePolicy,
  onDeletePolicy,
  userRole,
  emergencyKillSwitch = false
}: PoliciesViewProps) {
  const [showBuilder, setShowBuilder] = useState(false);
  const [policyName, setPolicyName] = useState('');
  const [department, setDepartment] = useState('Engineering SaaS');
  const [maxAmount, setMaxAmount] = useState('5000');
  const [dailyLimit, setDailyLimit] = useState('15000');
  const [monthlyLimit, setMonthlyLimit] = useState('50000');
  const [approvalThreshold, setApprovalThreshold] = useState('1000');
  const [allowlistStr, setAllowlistStr] = useState('aws.amazon.com, openai.com, github.com');
  const [blocklistStr, setBlocklistStr] = useState('supervps-china.xyz');
  const [countriesStr, setCountriesStr] = useState('RU, CN');
  const [timeStart, setTimeStart] = useState('23:00');
  const [timeEnd, setTimeEnd] = useState('05:00');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Cannot construct policies during active emergency shutdown.');
      return;
    }
    if (!policyName.trim()) return;
    if (!hasPermission(userRole, 'CREATE_POLICY')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to create policies.`);
      return;
    }
    setIsSubmitting(true);

    const allowlistedMerchants = allowlistStr.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const blocklistedMerchants = blocklistStr.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const countryRestrictions = countriesStr.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);

    await onCreatePolicy({
      name: policyName,
      department,
      maxTransactionAmount: Number(maxAmount),
      dailySpendLimit: Number(dailyLimit),
      monthlySpendLimit: Number(monthlyLimit),
      approvalThreshold: Number(approvalThreshold),
      allowlistedMerchants,
      blocklistedMerchants,
      countryRestrictions,
      timeRestrictionStart: timeStart,
      timeRestrictionEnd: timeEnd
    });

    setIsSubmitting(false);
    setPolicyName('');
    setShowBuilder(false);
  };

  const handleToggleActive = async (policy: Policy) => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Active states are frozen during emergency shutdown.');
      return;
    }
    if (!hasPermission(userRole, 'TOGGLE_POLICY')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to toggle policy states.`);
      return;
    }
    await onUpdatePolicy(policy.id, { isActive: !policy.isActive });
  };

  const handleDelete = async (id: string) => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Policy records are read-only during emergency shutdown.');
      return;
    }
    if (!hasPermission(userRole, 'DELETE_POLICY')) {
      alert(`RBAC Violation: ${userRole} is unauthorized to delete policies.`);
      return;
    }
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this firewall policy ruleset?');
    if (confirmDelete) {
      await onDeletePolicy(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-tight">Security Policy Builder</h2>
          <p className="text-xs text-zinc-400">Establish zero-trust transaction limits, domain filters, and geographic restrictions.</p>
        </div>
        {hasPermission(userRole, 'CREATE_POLICY') && (
          <button
            onClick={() => {
              if (emergencyKillSwitch) {
                alert('Firewall Lockdown: Active security policies cannot be modified during shutdown.');
                return;
              }
              setShowBuilder(!showBuilder);
            }}
            disabled={emergencyKillSwitch}
            className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all flex items-center space-x-1.5 self-start sm:self-center shadow-lg ${
              emergencyKillSwitch
                ? 'bg-red-950/20 border border-red-500/30 text-red-400/80 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/10 cursor-pointer'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Assemble Security Policy</span>
          </button>
        )}
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">SYSTEM LOCKDOWN:</span> COMPLIANCE POLICIES ARE FROZEN AND READ-ONLY. No policy changes can be saved or deployed until the emergency shutdown is fully terminated.
          </div>
        </div>
      )}

      {/* Visual Policy Creation Wizard */}
      {showBuilder && (
        <div className="glass-card p-6 rounded-xl border border-blue-500/20 bg-blue-950/5 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#27272a] pb-2">
            <div className="flex items-center space-x-2">
              <Sliders className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-semibold font-display text-white">Assemble Compliance Guardrails</h3>
            </div>
            <button onClick={() => setShowBuilder(false)} className="text-zinc-500 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Policy Profile Name</label>
                <input
                  type="text"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  placeholder="e.g. Sandbox Procurement Limiters"
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Target Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Engineering, R&D Lab"
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Limits */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#27272a]/60 pt-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Max Per Tx ($)</label>
                <input
                  type="number"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Daily Cap ($)</label>
                <input
                  type="number"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Monthly Cap ($)</label>
                <input
                  type="number"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Review Trigger ($)</label>
                <input
                  type="number"
                  value={approvalThreshold}
                  onChange={(e) => setApprovalThreshold(e.target.value)}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Filtering lists */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-[#27272a]/60 pt-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Domain Allowlist (Comma separated)</label>
                <textarea
                  value={allowlistStr}
                  onChange={(e) => setAllowlistStr(e.target.value)}
                  placeholder="aws.amazon.com, openai.com"
                  rows={2}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Domain Blocklist (Comma separated)</label>
                <textarea
                  value={blocklistStr}
                  onChange={(e) => setBlocklistStr(e.target.value)}
                  placeholder="shadyvps.xyz"
                  rows={2}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Restricted Countries (ISO Codes)</label>
                <textarea
                  value={countriesStr}
                  onChange={(e) => setCountriesStr(e.target.value)}
                  placeholder="CN, RU, KP"
                  rows={2}
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Operating Curfew */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#27272a]/60 pt-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Late-Hour Block Start</label>
                  <input
                    type="text"
                    value={timeStart}
                    onChange={(e) => setTimeStart(e.target.value)}
                    placeholder="23:00"
                    className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Block End Hour</label>
                  <input
                    type="text"
                    value={timeEnd}
                    onChange={(e) => setTimeEnd(e.target.value)}
                    placeholder="05:00"
                    className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex space-x-2 items-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg py-2 transition-all cursor-pointer shadow-lg shadow-blue-900/10"
                >
                  {isSubmitting ? 'Engraving Ruleset...' : 'Enforce Policy Rules'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Active Rules List */}
      <div className="space-y-4">
        {policies.map((p) => (
          <div
            key={p.id}
            className={`glass-card p-5 rounded-xl border transition-all ${
              p.isActive ? 'border-[#27272a] bg-[#09090b]/40 hover:border-blue-500/10' : 'border-[#27272a]/60 opacity-50 bg-[#09090b]/10'
            }`}
          >
            {/* Title Block */}
            <div className="flex items-start justify-between border-b border-[#27272a]/50 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-semibold font-display text-white">{p.name}</h3>
                  <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 border border-[#27272a] px-1.5 py-0.5 rounded">
                    {p.department}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-zinc-500">POLICY KEY: {p.id}</span>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => hasPermission(userRole, 'TOGGLE_POLICY') && handleToggleActive(p)}
                  disabled={emergencyKillSwitch || !hasPermission(userRole, 'TOGGLE_POLICY')}
                  className={`text-xs font-mono font-bold px-2 py-1 rounded transition-all ${
                    emergencyKillSwitch || !hasPermission(userRole, 'TOGGLE_POLICY')
                      ? 'bg-zinc-950/20 text-zinc-600 border border-zinc-900 cursor-not-allowed opacity-40'
                      : p.isActive
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 cursor-pointer'
                      : 'bg-zinc-800 text-zinc-400 border border-[#27272a] cursor-pointer'
                  }`}
                >
                  {emergencyKillSwitch ? 'LOCKDOWN' : p.isActive ? 'SHIELD ENGAGED' : 'PAUSED'}
                </button>

                {hasPermission(userRole, 'DELETE_POLICY') && (
                  <button
                    onClick={() => handleDelete(p.id)}
                    disabled={emergencyKillSwitch}
                    className={`transition-all ${
                      emergencyKillSwitch
                        ? 'text-zinc-700 cursor-not-allowed opacity-30'
                        : 'text-zinc-500 hover:text-red-400 cursor-pointer'
                    }`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Policy Parameters Visual Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 font-mono text-[11px]">
              <div>
                <p className="text-zinc-500 uppercase text-[8px] tracking-wider mb-0.5">Max Amount Limit</p>
                <p className="font-bold text-white">${p.maxTransactionAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase text-[8px] tracking-wider mb-0.5">Daily Budget</p>
                <p className="font-bold text-blue-400">${p.dailySpendLimit.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase text-[8px] tracking-wider mb-0.5">Monthly Limit</p>
                <p className="font-bold text-blue-400">${p.monthlySpendLimit.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-zinc-500 uppercase text-[8px] tracking-wider mb-0.5">Human review threshold</p>
                <p className="font-bold text-amber-500">${p.approvalThreshold.toLocaleString()}</p>
              </div>
            </div>

            {/* Domain rules & Compliance flags */}
            <div className="mt-4 pt-3 border-t border-[#27272a]/50 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-[9.5px] font-mono text-emerald-400 flex items-center space-x-1 uppercase">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>Approved Merchant Allowlist</span>
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {p.allowlistedMerchants.length > 0 ? (
                    p.allowlistedMerchants.map((m, mi) => (
                      <span key={mi} className="bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-[10px] font-mono px-1.5 py-0.5 rounded">
                        {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-500 text-[10px] italic font-mono">None (Allow All domains except blocklist)</span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9.5px] font-mono text-red-400 flex items-center space-x-1 uppercase">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Forbidden Domain Blocklist</span>
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {p.blocklistedMerchants.length > 0 ? (
                    p.blocklistedMerchants.map((m, mi) => (
                      <span key={mi} className="bg-red-500/5 border border-red-500/10 text-red-400 text-[10px] font-mono px-1.5 py-0.5 rounded">
                        {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-500 text-[10px] italic font-mono">No domains blocked</span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9.5px] font-mono text-amber-400 flex items-center space-x-1 uppercase">
                  <Globe className="h-3.5 w-3.5" />
                  <span>Geographic compliance block</span>
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {p.countryRestrictions.length > 0 ? (
                    p.countryRestrictions.map((c, ci) => (
                      <span key={ci} className="bg-amber-500/5 border border-amber-500/10 text-amber-400 text-[10px] font-mono px-1.5 py-0.5 rounded">
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-500 text-[10px] italic font-mono">No regional restrictions</span>
                  )}
                </div>
              </div>
            </div>

            {/* Time restriction indicators */}
            {p.timeRestrictionStart && p.timeRestrictionEnd && (
              <div className="mt-3 pt-2 border-t border-[#27272a]/30 flex items-center space-x-1.5 text-[10.5px] font-mono text-amber-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Operating Curfew: Automatic review required for transactions initiated between {p.timeRestrictionStart} and {p.timeRestrictionEnd}.</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
