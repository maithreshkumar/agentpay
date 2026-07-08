import React, { useState } from 'react';
import {
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Users,
  Activity,
  ArrowRight,
  Sparkles,
  Zap,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend
} from 'recharts';
import { DashboardMetrics, Transaction } from '../types';

interface DashboardViewProps {
  metrics: DashboardMetrics;
  chartData: {
    dailySpendSeries: any[];
    merchantDistribution: any[];
    riskTrend: any[];
  };
  transactions: Transaction[];
  onSimulate: (data: {
    provider: 'chatgpt' | 'claude' | 'gemini' | 'langchain' | 'custom';
    amount: number;
    domain: string;
    purpose: string;
    country: string;
    agentId: string;
  }) => Promise<Transaction | null>;
  agents: any[];
  emergencyKillSwitch?: boolean;
}

export default function DashboardView({
  metrics,
  chartData,
  transactions,
  onSimulate,
  agents,
  emergencyKillSwitch = false
}: DashboardViewProps) {
  // Simulator form state
  const [provider, setProvider] = useState<'chatgpt' | 'claude' | 'gemini' | 'langchain' | 'custom'>('chatgpt');
  const [amount, setAmount] = useState('450.00');
  const [domain, setDomain] = useState('openai.com');
  const [purpose, setPurpose] = useState('Replenish vector db embedding tokens');
  const [country, setCountry] = useState('US');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<Transaction | null>(null);

  // Set default agent if available
  React.useEffect(() => {
    if (agents.length > 0 && !selectedAgent) {
      setSelectedAgent(agents[0].id);
    }
  }, [agents, selectedAgent]);

  const handleSubmitSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Cannot initiate transactions while Emergency Kill Switch is active.');
      return;
    }
    if (!selectedAgent) return;
    setIsSimulating(true);
    setSimResult(null);

    const result = await onSimulate({
      provider,
      amount: parseFloat(amount) || 0,
      domain,
      purpose,
      country,
      agentId: selectedAgent
    });

    setIsSimulating(false);
    if (result) {
      setSimResult(result);
    }
  };

  // Preset templates for quick simulation seeding
  const loadPreset = (preset: {
    provider: 'chatgpt' | 'claude' | 'gemini' | 'langchain';
    amount: string;
    domain: string;
    purpose: string;
    country: string;
  }) => {
    setProvider(preset.provider);
    setAmount(preset.amount);
    setDomain(preset.domain);
    setPurpose(preset.purpose);
    setCountry(preset.country);
  };

  const presets = [
    {
      name: 'Safe API Purchase (OpenAI)',
      icon: '🟢',
      preset: { provider: 'chatgpt' as const, amount: '45.00', domain: 'openai.com', purpose: 'Standard chatbot pipeline validation', country: 'US' }
    },
    {
      name: 'Large AWS Infra Purchase (Dual Auth)',
      icon: '🟡',
      preset: { provider: 'gemini' as const, amount: '4250.00', domain: 'aws.amazon.com', purpose: 'Auto-scaling compute clusters for July sprint', country: 'US' }
    },
    {
      name: 'Malicious Domain Block (CN Router)',
      icon: '🔴',
      preset: { provider: 'claude' as const, amount: '850.00', domain: 'supervps-china.xyz', purpose: 'Rerouting scrapers through backdoor proxy nodes', country: 'CN' }
    },
    {
      name: 'Context Mismatch (Gift Shop Tech)',
      icon: '⚠️',
      preset: { provider: 'langchain' as const, amount: '2500.00', domain: 'giftsgalore.com', purpose: 'Buying high-performance GPU tensor clusters', country: 'US' }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-tight">Security Dashboard</h2>
          <p className="text-xs text-zinc-400">Real-time telemetry, transaction guardrails, and compliance logs.</p>
        </div>
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">CRITICAL ALARM:</span> EMERGENCY KILL SWITCH ENGAGED. All AI payment agent communication has been severed. Active guard status is suspended.
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="glass-card p-4.5 rounded-xl border border-[#27272a]/80 hover:border-blue-500/20 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Today's Secured Vol</span>
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-display text-white tracking-tight">
              ${metrics.todaySpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            {emergencyKillSwitch ? (
              <p className="text-[10px] text-red-400 mt-1 font-mono flex items-center space-x-1 font-bold">
                <span>● SHUTDOWN ACTIVE</span>
                <span className="text-zinc-500">• Pipeline Dormant</span>
              </p>
            ) : (
              <p className="text-[10px] text-blue-400 mt-1 font-mono flex items-center space-x-1">
                <span>● ACTIVE GUARD</span>
                <span className="text-zinc-500">• 100% analyzed</span>
              </p>
            )}
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-card p-4.5 rounded-xl border border-[#27272a]/80 hover:border-blue-500/20 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Blocked Violations</span>
            <div className="p-2 bg-red-500/10 rounded-lg text-red-400 border border-red-500/20">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-display text-white tracking-tight">
              {metrics.blockedCount}
            </div>
            <p className="text-[10px] text-red-400 mt-1 font-mono">
              Saved ${(metrics.blockedCount * 450).toLocaleString()} in unauthorized leakages
            </p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-card p-4.5 rounded-xl border border-[#27272a]/80 hover:border-blue-500/20 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Reviews Pending</span>
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-display text-white tracking-tight">
              {emergencyKillSwitch ? 0 : metrics.pendingApprovalsCount}
            </div>
            {emergencyKillSwitch ? (
              <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                Queue frozen during shutdown
              </p>
            ) : (
              <p className="text-[10px] text-amber-400 mt-1 font-mono flex items-center space-x-1">
                <span>⚠️ Action required</span>
                <span className="text-zinc-500">• Dual-sig limit exceeded</span>
              </p>
            )}
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card p-4.5 rounded-xl border border-[#27272a]/80 hover:border-blue-500/20 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">Agents & Trust Index</span>
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-bold font-display text-white tracking-tight">
              {emergencyKillSwitch ? 'SHUTDOWN' : `${metrics.connectedAgentsCount} Active`}
            </div>
            <p className="text-[10px] text-blue-400 mt-1 font-mono">
              Avg Merchant Trust: {metrics.avgMerchantTrust}/100
            </p>
          </div>
        </div>
      </div>

      {/* Embedded Firewall Traffic Simulator Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between border-b border-[#27272a]/60 pb-3">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-semibold font-display text-white">Live Firewall Traffic Simulator</h3>
            </div>
            <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
              No Real Money Moved
            </span>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">Quick Scenarios</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => !emergencyKillSwitch && loadPreset(p.preset)}
                  disabled={emergencyKillSwitch}
                  className={`flex items-center justify-between bg-[#18181b]/60 hover:bg-zinc-800/40 border border-[#27272a] hover:border-zinc-700 rounded-lg p-2.5 text-left text-[11px] text-zinc-300 transition-all ${emergencyKillSwitch ? 'opacity-40 cursor-not-allowed border-red-950/30' : 'cursor-pointer'} group`}
                >
                  <span className="truncate pr-1">
                    <span className="mr-1.5">{p.icon}</span>
                    {p.name}
                  </span>
                  {!emergencyKillSwitch && <ArrowRight className="h-3 w-3 text-zinc-600 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitSimulation} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">AI Provider Adapter</label>
              <select
                value={provider}
                onChange={(e: any) => setProvider(e.target.value)}
                disabled={emergencyKillSwitch}
                className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <option value="chatgpt">ChatGPT (OpenAI Adapter Scheme)</option>
                <option value="claude">Claude (Anthropic Tool Call Adapter)</option>
                <option value="gemini">Gemini (Google GenAI Tool Call Schema)</option>
                <option value="langchain">LangChain (LangGraph Agentic Output)</option>
                <option value="custom">Standard JSON Payment Intent</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Initiating AI Agent</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                disabled={emergencyKillSwitch}
                className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {agents.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Merchant Domain</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={emergencyKillSwitch}
                placeholder="e.g. aws.amazon.com"
                className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Amount (USD)</label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={emergencyKillSwitch}
                  placeholder="e.g. 450.00"
                  className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none text-right disabled:opacity-40 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Node Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={emergencyKillSwitch}
                  placeholder="e.g. US"
                  className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:border-blue-500 focus:outline-none text-center disabled:opacity-40 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Task Objective / Purpose</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                disabled={emergencyKillSwitch}
                placeholder="Why is the AI initiating this payment?"
                className="w-full text-xs bg-[#09090b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 focus:border-blue-500 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              disabled={isSimulating || emergencyKillSwitch}
              className={`sm:col-span-2 w-full text-white text-xs font-semibold rounded-lg py-2.5 transition-all flex items-center justify-center space-x-1.5 shadow-lg ${emergencyKillSwitch ? 'bg-red-950/20 text-red-400 border border-red-950/50 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/20 cursor-pointer'}`}
            >
              <Sparkles className="h-4 w-4" />
              <span>{emergencyKillSwitch ? 'SIMULATOR DISABLED: FIREWALL SHUTDOWN IN EFFECT' : isSimulating ? 'Processing Firewall Pipe...' : 'Launch Simulated Payment Intent'}</span>
            </button>
          </form>
        </div>

        {/* Live Traffic Output Window */}
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-4 flex flex-col h-[400px] overflow-hidden justify-between">
          <div className="flex items-center justify-between border-b border-[#27272a] pb-2.5">
            <span className="text-xs font-semibold text-white font-display">Firewall Response Window</span>
            <span className={`h-2 w-2 rounded-full ${emergencyKillSwitch ? 'bg-red-500 animate-pulse' : 'bg-blue-500 animate-pulse'}`}></span>
          </div>

          <div className="flex-1 my-3 overflow-y-auto scrollbar space-y-3 font-mono text-[11px] leading-relaxed">
            {emergencyKillSwitch ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-red-500 space-y-3 p-4 bg-red-950/10 border border-red-500/20 rounded-lg animate-fadeIn">
                <AlertTriangle className="h-10 w-10 text-red-400" />
                <p className="text-xs font-bold uppercase tracking-wider">ALL CHANNELS DROPPED</p>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Emergency shutdown sequence active. No payment validation routers are listening. Handshakes are unconditionally dropped.
                </p>
              </div>
            ) : simResult ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#27272a]">
                  <span className="text-zinc-400">TX ID: {simResult.id}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    simResult.decision === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    simResult.decision === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    simResult.decision === 'approval_required' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    {simResult.decision.toUpperCase().replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[10px] text-zinc-400">
                  <span>Merchant: {simResult.merchantName}</span>
                  <span className="text-right">Risk Score: {simResult.riskScore}/100</span>
                  <span>Amount: ${simResult.amount.toFixed(2)}</span>
                  <span className="text-right">Trust Score: {simResult.merchantTrustScore}/100</span>
                </div>

                {/* Engine logs */}
                <div className="border-t border-[#27272a]/80 pt-2 space-y-1 text-[10px]">
                  <p className="text-zinc-500 font-bold uppercase">Decision Trace Log:</p>
                  <p className="text-zinc-300 flex items-center space-x-1">
                    <span className="text-emerald-500">✔</span> <span>Identity cryptographic verified</span>
                  </p>
                  {simResult.policyResults.map((p, pi) => (
                    <p key={pi} className={p.passed ? "text-zinc-300" : "text-red-400"}>
                      <span className={p.passed ? "text-emerald-500" : "text-red-400"}>{p.passed ? "✔" : "✘"}</span> {p.ruleName}: {p.passed ? 'Passed' : 'Failed'}
                    </p>
                  ))}
                  {simResult.failureReason && (
                    <p className="text-amber-400 italic">Notice: {simResult.failureReason}</p>
                  )}
                </div>
              </div>
            ) : isSimulating ? (
              <div className="h-full flex flex-col items-center justify-center space-y-2 text-center text-zinc-500">
                <Activity className="h-8 w-8 text-blue-400 animate-spin" />
                <p className="text-[10px] font-mono">CRYPTOGRAPHIC PIPELINE RUNNING...</p>
                <p className="text-[9px]">Evaluating Identity Signature &amp; Policies</p>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-1">
                <span className="text-2xl">⚡</span>
                <p className="text-zinc-400">Pipeline Idle.</p>
                <p className="text-[10px] text-zinc-600">Select a preset or enter values above and launch the simulated agent request.</p>
              </div>
            )}
          </div>

          <div className="text-[9.5px] text-zinc-500 bg-[#0c0c0e] p-2 rounded border border-[#27272a]/40 text-center font-mono">
            SECURE REST GATEWAY: POST /api/payment-intent
          </div>
        </div>
      </div>

      {/* Recharts Performance Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spend Area Chart */}
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold font-display text-white">Daily Spending Protection Index</h3>
            <span className="text-[10px] font-mono text-zinc-500">Last 7 Days (USD)</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.dailySpendSeries} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.4} />
                <XAxis dataKey="date" stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                <Area name="Secured Settlement" type="monotone" dataKey="Approved" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorApproved)" />
                <Area name="Blocked Leaks" type="monotone" dataKey="Blocked" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorBlocked)" />
                <Area name="Observe Mode (Tolerated)" type="monotone" dataKey="SimBlocked" stroke="#f59e0b" strokeWidth={1} strokeDasharray="3 3" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Merchant Category Distribution */}
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-4 space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold font-display text-white">Merchant Domain Distribution</h3>
            <p className="text-[10px] text-zinc-500">Highest volume destinations over last 30 days.</p>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.merchantDistribution} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={7} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', fontSize: '10px' }} />
                <Bar dataKey="value" name="Volume %" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {chartData.merchantDistribution.map((entry, index) => {
                    const colors = ['#3b82f6', '#60a5fa', '#f59e0b', '#6366f1'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[9.5px] font-mono text-zinc-500 space-y-1">
            <p className="flex justify-between"><span>Amazon Web Services:</span> <span className="text-emerald-500">45%</span></p>
            <p className="flex justify-between"><span>OpenAI Token Platform:</span> <span className="text-blue-500">35%</span></p>
          </div>
        </div>
      </div>

      {/* Live Event Alerts Log */}
      <div className="glass-card p-5 rounded-xl border border-[#27272a] space-y-3">
        <div className="flex items-center justify-between border-b border-[#27272a] pb-2.5">
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
            <h3 className="text-sm font-semibold font-display text-white">Live Firewall Threat Logs</h3>
          </div>
          <span className="text-[10px] font-mono text-zinc-400">SIEM STREAM ACTIVE</span>
        </div>
        <div className="space-y-2">
          {transactions.slice(0, 3).map((tx) => (
            <div key={tx.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-[#18181b]/40 border border-[#27272a] hover:border-zinc-700/60 transition-all space-y-2 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <div className={`p-1.5 rounded-md ${
                  tx.decision === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                  tx.decision === 'rejected' ? 'bg-red-500/10 text-red-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  {tx.decision === 'approved' ? <CheckCircle className="h-4 w-4" /> :
                   tx.decision === 'rejected' ? <XCircle className="h-4 w-4" /> :
                   <AlertTriangle className="h-4 w-4" />}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-white font-mono">{tx.id}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">• {tx.agentName}</span>
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-0.5">
                    Requested ${tx.amount.toFixed(2)} at <span className="font-mono text-blue-400">{tx.merchantDomain}</span> ({tx.purpose})
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-right">
                <div className="text-right">
                  <p className="text-xs font-bold text-white font-mono">${tx.amount.toFixed(2)}</p>
                  <p className="text-[9px] text-zinc-500 font-mono">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="text-center w-12">
                  <div className={`text-[10px] font-mono font-bold ${
                    tx.riskScore > 60 ? 'text-red-400' : tx.riskScore > 30 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {tx.riskScore}%
                  </div>
                  <div className="text-[7.5px] text-zinc-500 uppercase font-mono">Risk</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
