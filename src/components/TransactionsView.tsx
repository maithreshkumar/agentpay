import React, { useState } from 'react';
import {
  CreditCard,
  Search,
  SlidersHorizontal,
  X,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  FileText,
  DollarSign
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionsViewProps {
  transactions: Transaction[];
  agents: any[];
  emergencyKillSwitch?: boolean;
}

export default function TransactionsView({
  transactions,
  agents,
  emergencyKillSwitch = false
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [activeTx, setActiveTx] = useState<Transaction | null>(null);

  // Filters
  const filtered = transactions.filter(t => {
    const matchSearch =
      t.merchantName.toLowerCase().includes(search.toLowerCase()) ||
      t.merchantDomain.toLowerCase().includes(search.toLowerCase()) ||
      t.purpose.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.agentName.toLowerCase().includes(search.toLowerCase());

    const matchAgent = !selectedAgentId || t.agentId === selectedAgentId;
    const matchStatus = !selectedStatus || t.status === selectedStatus;

    return matchSearch && matchAgent && matchStatus;
  });

  return (
    <div className="space-y-6 relative min-h-screen">
      {/* Drawer Overlay */}
      {activeTx && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 transition-all duration-300"
          onClick={() => setActiveTx(null)}
        />
      )}

      {/* Details Slide-out Drawer */}
      <div
        className={`fixed top-0 right-0 h-screen w-full md:w-[500px] bg-[#0c0c0e] border-l border-[#27272a] shadow-2xl z-40 transform transition-transform duration-300 overflow-y-auto scrollbar ${
          activeTx ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {activeTx && (
          <div className="p-6 space-y-6">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#27272a] pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded border border-[#27272a] uppercase tracking-wide">
                  FORENSIC AUDIT FILE
                </span>
                <h3 className="text-base font-bold font-display text-white mt-1">{activeTx.id}</h3>
              </div>
              <button
                onClick={() => setActiveTx(null)}
                className="text-zinc-400 hover:text-white bg-[#0c0c0e] border border-[#27272a] p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Core Summary card */}
            <div className="p-4 rounded-xl bg-[#09090b] border border-[#27272a]/80 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Enforcing Agent</span>
                <span className="text-white font-semibold">{activeTx.agentName}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Merchant Domain</span>
                <span className="text-blue-400 font-semibold font-mono">{activeTx.merchantDomain}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Purpose Intended</span>
                <span className="text-zinc-300 truncate max-w-[250px]">{activeTx.purpose}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Wire Volume</span>
                <span className="text-white font-bold font-mono text-sm">${activeTx.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-mono">Enforced Mode</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${activeTx.simulationMode ? "bg-amber-500/10 text-amber-400 border border-amber-500/15" : "bg-[#2563eb]/10 text-blue-400 border border-blue-500/15"}`}>
                  {activeTx.simulationMode ? "OBSERVE ONLY" : "ACTIVE SHIELD"}
                </span>
              </div>
            </div>

            {/* PIPELINE PROGRESS FLOW TIMELINE */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Firewall Processing Timeline</h4>
              <div className="space-y-3 font-mono text-[10.5px]">
                {/* Step 1 */}
                <div className="flex items-start space-x-2.5">
                  <div className="h-4 w-4 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center text-[8px] font-bold mt-0.5">1</div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Identity Cryptographic Verified</p>
                    <p className="text-[9px] text-zinc-400 mt-0.5">Signature match validated, replay-prevention nonce OK.</p>
                  </div>
                </div>
                {/* Step 2 */}
                <div className="flex items-start space-x-2.5">
                  <div className={`h-4 w-4 rounded-full flex items-center justify-center text-[8px] font-bold mt-0.5 ${
                    activeTx.decision === 'rejected' ? 'bg-red-500/20 border border-red-500 text-red-400' : 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                  }`}>2</div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Compliance Policy Inspection</p>
                    <p className="text-[9px] text-zinc-400 mt-0.5">Scanned budget ceilings, allows/blocks, geo coordinates.</p>
                  </div>
                </div>
                {/* Step 3 */}
                <div className="flex items-start space-x-2.5">
                  <div className="h-4 w-4 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center text-[8px] font-bold mt-0.5">3</div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Merchant Domain Threat Assessment</p>
                    <p className="text-[9px] text-zinc-400 mt-0.5">Assessed trust score {activeTx.merchantTrustScore}/100 based on SSL, domain age, category.</p>
                  </div>
                </div>
                {/* Step 4 */}
                <div className="flex items-start space-x-2.5">
                  <div className="h-4 w-4 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center text-[8px] font-bold mt-0.5">4</div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Dynamic Risk Score Computed</p>
                    <p className="text-[9px] text-zinc-400 mt-0.5">Score: {activeTx.riskScore}%. Threshold rules evaluated.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RULE-BY-RULE POLICY ENGINE RESULTS */}
            <div className="space-y-2 border-t border-[#27272a] pt-4">
              <h4 className="text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Policy Engine Verification</h4>
              <div className="space-y-2">
                {activeTx.policyResults.map((p, pi) => (
                  <div key={pi} className="p-3 rounded-lg bg-zinc-900/40 border border-[#27272a] flex items-start space-x-2.5">
                    <div className="mt-0.5 flex-shrink-0">
                      {p.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{p.ruleName}</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">{p.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DYNAMIC RISK SCORE FACTORS EXPLAINER */}
            <div className="space-y-3 border-t border-[#27272a] pt-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <h4 className="text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Dynamic Risk Assessments</h4>
                  {activeTx.isAiAnalyzed && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono animate-pulse">
                      Gemini Threat AI
                    </span>
                  )}
                </div>
                <span className={`text-xs font-bold font-mono ${activeTx.riskScore > 60 ? "text-red-400" : activeTx.riskScore > 35 ? "text-amber-400" : "text-emerald-400"}`}>
                  Risk Score: {activeTx.riskScore}%
                </span>
              </div>
              <div className="bg-[#09090b] p-3.5 rounded-xl border border-[#27272a] space-y-1 text-[10px] font-mono leading-relaxed">
                {activeTx.riskExplanations.map((exp, exi) => (
                  <p key={exi} className="text-zinc-300">
                    <span className="text-zinc-500 mr-2">›</span>
                    {exp}
                  </p>
                ))}
              </div>
            </div>

            {/* MERCHANT TRUST EXPLANATIONS */}
            <div className="space-y-3 border-t border-[#27272a] pt-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <h4 className="text-[11px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Merchant Domain Verification</h4>
                  {activeTx.isAiAnalyzed && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono animate-pulse">
                      Gemini Threat AI
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold font-mono text-emerald-400">
                  Trust Score: {activeTx.merchantTrustScore}/100
                </span>
              </div>
              <div className="bg-[#09090b] p-3.5 rounded-xl border border-[#27272a] space-y-1 text-[10px] font-mono leading-relaxed">
                {activeTx.merchantTrustExplanations.map((exp, mti) => (
                  <p key={mti} className="text-zinc-300">
                    <span className="text-zinc-500 mr-2">›</span>
                    {exp}
                  </p>
                ))}
              </div>
            </div>

            {activeTx.failureReason && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[10.5px] p-3 rounded-lg font-mono leading-snug">
                <strong>Enforcement Decision Notice:</strong> {activeTx.failureReason}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid Layout Filter Bar */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">Enterprise Transaction Grid</h2>
        <p className="text-xs text-zinc-400">Inspect compliance verdicts, trace engine results, and open logs drawers.</p>
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">SYSTEM LOCKDOWN:</span> ALL PAYMENT CHANNELS INACTIVATED. Incoming transactions are unconditionally blocked and dropped. Real-time telemetry is dormant.
          </div>
        </div>
      )}

      {/* Filter and Search */}
      <div className={`grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-xl border ${emergencyKillSwitch ? 'bg-zinc-950/20 border-red-500/10' : 'bg-[#0c0c0e] border-[#27272a]/80'}`}>
        <div className="sm:col-span-6 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder={emergencyKillSwitch ? 'Search disabled during shutdown...' : 'Search by Merchant, Agent, Purpose, or TX ID...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={emergencyKillSwitch}
            className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg pl-9 pr-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            disabled={emergencyKillSwitch}
            className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="">All AI Agents</option>
            {agents.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            disabled={emergencyKillSwitch}
            className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="">All Decisions</option>
            <option value="completed">COMPLETED (SFT)</option>
            <option value="pending_approval">HELD (REVIEW REQ)</option>
            <option value="blocked">BLOCKED (VIOLATION)</option>
          </select>
        </div>
      </div>

      {/* Enterprise Data Grid Table */}
      <div className={`bg-[#0c0c0e] rounded-xl border overflow-hidden ${emergencyKillSwitch ? 'border-red-500/10 opacity-55' : 'border-[#27272a]'}`}>
        <div className="overflow-x-auto scrollbar">
          <table className="w-full text-left border-collapse font-sans">
            <thead>
              <tr className="bg-[#09090b]/80 border-b border-[#27272a]/80 text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-4">Merchant Target</th>
                <th className="py-3 px-4">Objective Purpose</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Risk Score</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272a]/40 text-xs">
              {emergencyKillSwitch ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-red-400/80 font-mono">
                    ⚠️ ENTERPRISE TRANSACTION STREAM DROPPED: FIREWALL LOCKDOWN ACTIVE.
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setActiveTx(tx)}
                    className="hover:bg-zinc-900/30 transition-all cursor-pointer group"
                  >
                    {/* Timestamp */}
                    <td className="py-3.5 px-4 font-mono text-[10px] text-zinc-500 whitespace-nowrap">
                      {new Date(tx.timestamp).toLocaleString()}
                    </td>
                    {/* ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-white group-hover:text-blue-400 transition-colors">
                      {tx.id}
                    </td>
                    {/* Agent */}
                    <td className="py-3.5 px-4 font-medium text-zinc-300">
                      {tx.agentName}
                    </td>
                    {/* Merchant */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-semibold text-white">{tx.merchantName}</p>
                        <p className="text-[10px] text-blue-400 font-mono">{tx.merchantDomain}</p>
                      </div>
                    </td>
                    {/* Purpose */}
                    <td className="py-3.5 px-4 text-zinc-400 max-w-xs truncate" title={tx.purpose}>
                      {tx.purpose}
                    </td>
                    {/* Amount */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap">
                      ${tx.amount.toFixed(2)}
                    </td>
                    {/* Risk Score */}
                    <td className="py-3.5 px-4 text-center font-mono">
                      <div className="flex flex-col items-center">
                        <span className={`font-bold ${
                          tx.riskScore > 65 ? 'text-red-400' : tx.riskScore > 35 ? 'text-amber-400' : 'text-emerald-400'
                        }`}>
                          {tx.riskScore}%
                        </span>
                        <span className="text-[7.5px] text-zinc-500 uppercase">Trust: {tx.merchantTrustScore}</span>
                      </div>
                    </td>
                    {/* Verdict status */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase ${
                        tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        tx.status === 'blocked' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        tx.status === 'pending_approval' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-zinc-800 text-zinc-400 border border-[#27272a]'
                      }`}>
                        {tx.status === 'completed' ? 'Secured' :
                         tx.status === 'pending_approval' ? 'Held Review' :
                         tx.status === 'blocked' ? 'Blocked' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-zinc-500">
                    No transactions match the selected compliance parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
