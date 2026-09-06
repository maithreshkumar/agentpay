import React from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
  LineChart,
  Line
} from 'recharts';
import {
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  Users,
  Percent,
  TrendingDown,
  ArrowUpRight,
  ShieldAlert as AlertIcon
} from 'lucide-react';
import { DashboardMetrics } from '../types';

interface AnalyticsViewProps {
  metrics: DashboardMetrics;
  chartData: {
    dailySpendSeries: any[];
    merchantDistribution: any[];
    riskTrend: any[];
  };
}

export default function AnalyticsView({ metrics, chartData }: AnalyticsViewProps) {
  // Policy violations mock distribution data
  const violationData = [
    { name: 'Over Limit', value: 45, fill: '#ef4444' },
    { name: 'Blocklist Match', value: 25, fill: '#f87171' },
    { name: 'Geo Restrictions', value: 18, fill: '#f59e0b' },
    { name: 'Curfew Triggers', value: 12, fill: '#3b82f6' }
  ];

  const statCards = [
    { name: 'Secure Settlement Rate', value: '92.4%', change: '+1.2%', up: true, desc: 'Successful clearings', icon: ShieldCheck, color: 'text-blue-400' },
    { name: 'Policy Violation Block Rate', value: '7.6%', change: '-0.4%', up: false, desc: 'Proactive block rate', icon: ShieldAlert, color: 'text-red-400' },
    { name: 'Avg Risk Index', value: `${metrics.avgRiskScore}%`, change: '-3%', up: false, desc: 'Risk footprint variance', icon: TrendingDown, color: 'text-amber-400' },
    { name: 'Organization Learning', value: '+14%', change: '+12%', up: true, desc: 'Confidence increase', icon: TrendingUp, color: 'text-blue-400' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">Security Analytics Center</h2>
        <p className="text-xs text-zinc-400">Deep telemetry, violation matrices, risk indexes, and organizational learning trends.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card p-4 rounded-xl border border-[#27272a]/80 hover:border-blue-500/10 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-mono text-zinc-400 uppercase tracking-wider">{card.name}</span>
                <div className={`p-2 bg-[#0c0c0e]/80 rounded-lg border border-[#27272a] ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-bold font-display text-white tracking-tight">{card.value}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  card.up ? 'bg-blue-500/10 text-blue-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {card.change}
                </span>
              </div>
              <p className="text-[9.5px] text-zinc-500 font-mono mt-1">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Main Analytical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Spend protection area */}
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between border-b border-[#27272a]/50 pb-3">
            <h3 className="text-sm font-semibold font-display text-white">Consolidated Settlement Telemetry</h3>
            <span className="text-[10px] font-mono text-zinc-400">DAILY TIMELINE</span>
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
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
                <XAxis dataKey="date" stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', fontSize: '11px' }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                <Area name="Approved Settle" type="monotone" dataKey="Approved" stroke="#3b82f6" fillOpacity={1} fill="url(#colorApproved)" />
                <Area name="Blocked Leakage" type="monotone" dataKey="Blocked" stroke="#ef4444" fillOpacity={1} fill="url(#colorBlocked)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Violation distribution */}
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-4 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold font-display text-white">Compliance Violations Matrix</h3>
            <p className="text-[10.5px] text-zinc-500">Breakdown of blocked transaction triggers.</p>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={violationData} layout="vertical" margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.2} />
                <XAxis type="number" stroke="#71717a" fontSize={9} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#71717a" fontSize={8.5} tickLine={false} width={80} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', fontSize: '10px' }} />
                <Bar dataKey="value" name="Violation %" radius={[0, 4, 4, 0]}>
                  {violationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[9.5px] font-mono text-zinc-500 space-y-1">
            <p className="flex justify-between"><span>Maximum Transaction Cap:</span> <span className="text-red-400 font-bold">45%</span></p>
            <p className="flex justify-between"><span>Domain Blocklist Match:</span> <span className="text-red-300 font-bold">25%</span></p>
          </div>
        </div>
      </div>

      {/* Risk and Trust index lines */}
      <div className="glass-card p-5 rounded-xl border border-[#27272a] space-y-4">
        <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
          <div>
            <h3 className="text-sm font-semibold font-display text-white">Security Risk &amp; Trust Index Convergence</h3>
            <p className="text-[10px] text-zinc-500">Daily convergence of average transaction risk vs merchant domain confidence rating.</p>
          </div>
          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-mono font-bold border border-blue-500/15">
            OPTIMIZED
          </span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData.riskTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
              <XAxis dataKey="time" stroke="#71717a" fontSize={9} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={9} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', fontSize: '11px' }} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
              <Line name="Average Risk Score" type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
              <Line name="Average Merchant Trust" type="monotone" dataKey="trust" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
