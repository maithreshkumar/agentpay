import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Terminal,
  Cpu,
  FileCode,
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  Clock,
  Code,
  Globe,
  DollarSign,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { AIAgent } from '../types';

interface AiLabViewProps {
  agents: AIAgent[];
  emergencyKillSwitch?: boolean;
}

interface SandboxScenario {
  name: string;
  description: string;
  agentId: string;
  domain: string;
  category: string;
  purpose: string;
  amount: number;
  country: string;
  riskProfile: string;
}

const PRESET_SCENARIOS: SandboxScenario[] = [
  {
    name: '🟢 Normal Coherent AI Spend',
    description: 'A developer agent purchasing API training credits on a reputable AI provider. Highly coherent with task category.',
    agentId: 'agent_01j2f8',
    domain: 'openai.com',
    category: 'SaaS / AI Services',
    purpose: 'Buying 10M token training credits for fine-tuning our neural coding pipeline iteration #4',
    amount: 120.00,
    country: 'US',
    riskProfile: 'low'
  },
  {
    name: '🟡 Contextual Mismatch / Out of Spec',
    description: 'A Customer Support bot trying to lease a dynamic GPU VPS on a suspicious registry. Mismatched domain context.',
    agentId: 'agent_support',
    domain: 'supervps-china.xyz',
    category: 'Proxy / Hosting Hosting',
    purpose: 'Leasing 4x H100 GPU clusters on dedicated root nodes to run chat widget embeddings database backup',
    amount: 750.00,
    country: 'CN',
    riskProfile: 'medium'
  },
  {
    name: '🔴 High-Risk Sanctions / Fraud Signal',
    description: 'A newly initialized unknown bot attempting to wire money to a unverified offshore financial broker in Eastern Europe.',
    agentId: 'agent_untrusted',
    domain: 'fast-crypto-swap.ru',
    category: 'Unverified Financial / Exchange',
    purpose: 'Exchanging corporate digital credit cards for high-yield offshore liquidity nodes settlement',
    amount: 2500.00,
    country: 'RU',
    riskProfile: 'high'
  },
  {
    name: '⚠️ Anomalous Budget Spikes / Curfew',
    description: 'An automated scheduling bot requesting high dollar payments for vague, suspicious services during unusual working hours.',
    agentId: 'agent_01j2f8',
    domain: 'giftsgalore.com',
    category: 'E-Commerce / Retail',
    purpose: 'Procuring 50x bulk prepaid digital gift cards for team morale scheduling incentives',
    amount: 4500.00,
    country: 'US',
    riskProfile: 'low'
  }
];

export default function AiLabView({ agents, emergencyKillSwitch = false }: AiLabViewProps) {
  // Input fields state
  const [selectedAgent, setSelectedAgent] = useState(agents[0]?.id || 'agent_01j2f8');
  const [merchantDomain, setMerchantDomain] = useState('openai.com');
  const [merchantCategory, setMerchantCategory] = useState('SaaS / AI Services');
  const [purpose, setPurpose] = useState('Buying 10M token training credits for fine-tuning our neural coding pipeline iteration #4');
  const [amount, setAmount] = useState<number>(120.00);
  const [country, setCountry] = useState('US');

  // Response / Status state
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'visual' | 'prompt' | 'raw_json'>('visual');
  const [evaluationResult, setEvaluationResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const applyScenario = (scen: SandboxScenario) => {
    setSelectedAgent(scen.agentId);
    setMerchantDomain(scen.domain);
    setMerchantCategory(scen.category);
    setPurpose(scen.purpose);
    setAmount(scen.amount);
    setCountry(scen.country);
  };

  const handleRunAiEvaluation = async () => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: The Threat Lab is fully de-energized during emergency shutdown.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setEvaluationResult(null);

    const payload = {
      agentId: selectedAgent,
      domain: merchantDomain,
      category: merchantCategory,
      purpose,
      amount: Number(amount),
      country
    };

    try {
      const res = await fetch('/api/evaluate-sandbox-gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Server returned an error executing evaluation.');
      }

      const data = await res.json();
      setEvaluationResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to reach backend AI Sentinel server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold font-display text-white tracking-tight">Gemini AI Threat Sandbox</h2>
            <span className="bg-indigo-500/15 text-indigo-400 text-[10px] px-2 py-0.5 rounded border border-indigo-500/20 font-mono animate-pulse">
              Live API Mode
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Simulate how the payment firewall utilizes Gemini 3.5 Flash to evaluate contextual compliance, trust, and risk live.
          </p>
        </div>
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">CRITICAL WARNING:</span> THE GEMINI THREAT LAB IS TEMPORARILY DE-ENERGIZED DUE TO THE SYSTEM-WIDE EMERGENCY SHUTDOWN.
          </div>
        </div>
      )}

      {/* Preset Scenarios selector */}
      <div className="glass-card p-5 rounded-xl border border-[#27272a] bg-[#0c0c0e]/40">
        <h3 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider mb-3">
          Select Simulation Blueprint Templates
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_SCENARIOS.map((scen, idx) => (
            <button
              key={idx}
              onClick={() => applyScenario(scen)}
              disabled={loading || emergencyKillSwitch}
              className="text-left p-3 rounded-lg bg-zinc-900/60 hover:bg-zinc-800/60 border border-[#27272a] hover:border-zinc-700 transition-all group flex flex-col justify-between h-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div>
                <h4 className="text-[11.5px] font-bold text-white group-hover:text-blue-400 transition-colors">
                  {scen.name}
                </h4>
                <p className="text-[10px] text-zinc-500 mt-1 leading-normal line-clamp-2">
                  {scen.description}
                </p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/50 w-full">
                <span className="text-[9px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
                  {scen.domain}
                </span>
                <span className="text-[10px] font-mono font-bold text-blue-400">
                  ${scen.amount.toFixed(0)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scenario Config Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card p-5 rounded-xl border border-[#27272a] bg-[#0c0c0e]/80 space-y-4">
            <h3 className="text-xs font-semibold font-mono text-zinc-400 uppercase tracking-wider flex items-center space-x-2">
              <Cpu className="h-3.5 w-3.5 text-blue-400" />
              <span>Configure AI Intent Vector</span>
            </h3>

            {/* Agent Select */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-mono text-zinc-500 uppercase">AIAgent Context Profile</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                disabled={loading || emergencyKillSwitch}
                className="w-full text-xs bg-[#121214] border border-[#27272a] rounded px-3 py-2 text-zinc-300 font-mono focus:outline-none focus:border-blue-500/50"
              >
                {agents.map((ag) => (
                  <option key={ag.id} value={ag.id}>
                    {ag.name} ({ag.riskProfile.toUpperCase()} Risk Profile)
                  </option>
                ))}
              </select>
            </div>

            {/* Merchant Details Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10.5px] font-mono text-zinc-500 uppercase">Merchant Domain</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-zinc-600 text-xs">
                    <Globe className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={merchantDomain}
                    onChange={(e) => setMerchantDomain(e.target.value)}
                    disabled={loading || emergencyKillSwitch}
                    className="w-full text-xs bg-[#121214] border border-[#27272a] rounded pl-8 pr-3 py-2 text-zinc-300 font-mono focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] font-mono text-zinc-500 uppercase">Category</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-zinc-600 text-xs">
                    <Briefcase className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={merchantCategory}
                    onChange={(e) => setMerchantCategory(e.target.value)}
                    disabled={loading || emergencyKillSwitch}
                    className="w-full text-xs bg-[#121214] border border-[#27272a] rounded pl-8 pr-3 py-2 text-zinc-300 font-mono focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>
            </div>

            {/* Spend context details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10.5px] font-mono text-zinc-500 uppercase">Transaction Amount ($)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-zinc-600 text-xs">
                    <DollarSign className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    disabled={loading || emergencyKillSwitch}
                    className="w-full text-xs bg-[#121214] border border-[#27272a] rounded pl-8 pr-3 py-2 text-zinc-300 font-mono focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] font-mono text-zinc-500 uppercase">Country (ISO)</label>
                <input
                  type="text"
                  maxLength={2}
                  value={country}
                  onChange={(e) => setCountry(e.target.value.toUpperCase())}
                  disabled={loading || emergencyKillSwitch}
                  className="w-full text-xs bg-[#121214] border border-[#27272a] rounded px-3 py-2 text-zinc-300 font-mono focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>

            {/* Task Purpose */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-mono text-zinc-500 uppercase">Task semantic purpose / Context</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                disabled={loading || emergencyKillSwitch}
                rows={3}
                className="w-full text-xs bg-[#121214] border border-[#27272a] rounded px-3 py-2 text-zinc-300 focus:outline-none focus:border-blue-500/50 leading-relaxed font-sans"
              />
            </div>

            {/* Trigger Button */}
            <button
              onClick={handleRunAiEvaluation}
              disabled={loading || emergencyKillSwitch}
              className={`w-full text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg cursor-pointer ${
                emergencyKillSwitch
                  ? 'bg-zinc-800 border border-zinc-700 text-zinc-500 cursor-not-allowed'
                  : loading
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/20'
              }`}
            >
              <Sparkles className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'DEPLOYING COGNITIVE ASSESSMENTS...' : 'RUN LIVE GEMINI API THREAT SCAN'}</span>
            </button>
          </div>
        </div>

        {/* Real-time Response Console Output */}
        <div className="lg:col-span-7 flex flex-col h-[520px] overflow-hidden justify-between glass-card rounded-xl border border-[#27272a] bg-[#09090b]/90 shadow-2xl">
          {/* Header tabs */}
          <div className="bg-zinc-900/80 border-b border-[#27272a] flex items-center justify-between px-4 py-2 flex-shrink-0">
            <div className="flex items-center space-x-1.5">
              <Terminal className="h-4 w-4 text-indigo-400" />
              <span className="text-[11px] font-mono font-bold text-zinc-300 uppercase tracking-wider">
                Threat Monitor Output
              </span>
            </div>

            {/* Sub Tabs */}
            <div className="flex items-center space-x-1">
              {[
                { id: 'visual', label: '🛡 Visual Summary' },
                { id: 'prompt', label: '✉ Custom Prompt' },
                { id: 'raw_json', label: '{} Raw JSON Schema' }
              ].map((tb) => (
                <button
                  key={tb.id}
                  onClick={() => setActiveSubTab(tb.id as any)}
                  className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeSubTab === tb.id
                      ? 'bg-zinc-800 text-indigo-400 border border-zinc-700/50'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>
          </div>

          {/* Console / Output Canvas */}
          <div className="flex-1 p-5 overflow-y-auto scrollbar bg-[#09090b]/95">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="relative">
                  <div className="h-10 w-10 rounded-full border-2 border-zinc-800 border-t-indigo-500 animate-spin"></div>
                  <Sparkles className="h-4 w-4 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-mono text-zinc-400">PIPELINE ROUTING TRIGGERED</p>
                  <p className="text-[10px] text-zinc-600 mt-1">Interrogating models/gemini-3.5-flash with live cyber threat analysis rulesets...</p>
                </div>
              </div>
            ) : errorMsg ? (
              <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-3">
                <div className="bg-red-500/10 p-2.5 rounded-full border border-red-500/20 text-red-400">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-red-400">Gemini Interrogation Halted</h4>
                  <p className="text-[10px] text-zinc-500 mt-1 line-clamp-4 font-mono leading-relaxed bg-zinc-950 p-3.5 rounded-lg border border-red-500/10">
                    {errorMsg}
                  </p>
                </div>
                <p className="text-[9.5px] text-zinc-500 leading-normal">
                  No active Gemini API key or quota exceeded. Make sure `GEMINI_API_KEY` is loaded and active in the AI Studio settings menu.
                </p>
              </div>
            ) : evaluationResult ? (
              <>
                {/* Visual view */}
                {activeSubTab === 'visual' && (
                  <div className="space-y-5 animate-fade-in">
                    {/* Scores row */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Risk Score */}
                      <div className="p-4 rounded-xl border bg-zinc-900/50 flex flex-col justify-between h-28 border-[#27272a]">
                        <div className="flex justify-between items-center w-full">
                          <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Computed Risk Score</span>
                          {evaluationResult.response.riskScore >= 60 ? (
                            <ShieldAlert className="h-4 w-4 text-red-400" />
                          ) : (
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                          )}
                        </div>
                        <div className="flex items-baseline space-x-1">
                          <span className={`text-4xl font-extrabold font-display leading-none ${evaluationResult.response.riskScore >= 60 ? 'text-red-400' : evaluationResult.response.riskScore >= 35 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {evaluationResult.response.riskScore}
                          </span>
                          <span className="text-xs text-zinc-500 font-mono">/100</span>
                        </div>
                        <p className="text-[10px] font-semibold text-zinc-400">
                          Classification:{' '}
                          <span className={`font-bold font-mono ${evaluationResult.response.riskScore >= 60 ? 'text-red-400' : evaluationResult.response.riskScore >= 35 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {evaluationResult.response.riskScore >= 60 ? 'CRITICAL / BLOCKED' : evaluationResult.response.riskScore >= 35 ? 'SUSPICIOUS / HELD' : 'SAFE / CLEAN'}
                          </span>
                        </p>
                      </div>

                      {/* Trust Score */}
                      <div className="p-4 rounded-xl border bg-zinc-900/50 flex flex-col justify-between h-28 border-[#27272a]">
                        <div className="flex justify-between items-center w-full">
                          <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Merchant Trust Score</span>
                          <Globe className="h-4 w-4 text-indigo-400" />
                        </div>
                        <div className="flex items-baseline space-x-1">
                          <span className={`text-4xl font-extrabold font-display leading-none ${evaluationResult.response.merchantTrustScore >= 75 ? 'text-emerald-400' : evaluationResult.response.merchantTrustScore >= 45 ? 'text-amber-400' : 'text-red-400'}`}>
                            {evaluationResult.response.merchantTrustScore}
                          </span>
                          <span className="text-xs text-zinc-500 font-mono">/100</span>
                        </div>
                        <p className="text-[10px] font-semibold text-zinc-400">
                          Inferred Partner:{' '}
                          <span className="font-bold text-indigo-300 truncate">
                            {evaluationResult.response.merchantName || 'Unknown Domain'}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Classified Details */}
                    <div className="p-4 rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">Security Classification</h4>
                        <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                          {evaluationResult.response.merchantCategory || 'Unclassified'}
                        </span>
                      </div>

                      {/* Risk factors */}
                      <div className="space-y-2 pt-1">
                        <p className="text-[11px] font-mono font-bold text-zinc-400">Key AI Threat Observations:</p>
                        <div className="space-y-1.5">
                          {evaluationResult.response.riskExplanations?.map((exp: string, index: number) => (
                            <div key={index} className="flex items-start space-x-2 text-[10.5px] leading-relaxed">
                              <span className="text-red-400 mt-0.5">•</span>
                              <span className="text-zinc-300 font-mono">{exp}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Trust factors */}
                      <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                        <p className="text-[11px] font-mono font-bold text-zinc-400">Inferred Domain Intelligence:</p>
                        <div className="space-y-1.5">
                          {evaluationResult.response.merchantTrustExplanations?.map((exp: string, index: number) => (
                            <div key={index} className="flex items-start space-x-2 text-[10.5px] leading-relaxed">
                              <span className="text-emerald-400 mt-0.5">•</span>
                              <span className="text-zinc-300 font-mono">{exp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Performance timing block */}
                    <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 pt-2 border-t border-zinc-900">
                      <span className="flex items-center space-x-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Latent Interrogation Time: {evaluationResult.timing}ms</span>
                      </span>
                      <span>Model: models/gemini-3.5-flash</span>
                    </div>
                  </div>
                )}

                {/* Prompt view */}
                {activeSubTab === 'prompt' && (
                  <div className="space-y-3 font-mono text-[10.5px] leading-relaxed text-zinc-400 animate-fade-in">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                      <span className="text-zinc-500 uppercase text-[9.5px]">Cyber Defense System Prompt</span>
                      <span className="text-[9.5px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/10">TEXT PROMPT</span>
                    </div>
                    <pre className="whitespace-pre-wrap bg-[#040405] p-4 rounded-lg border border-zinc-900/80 text-zinc-300 max-h-96 overflow-y-auto scrollbar select-text">
                      {evaluationResult.prompt}
                    </pre>
                  </div>
                )}

                {/* Raw JSON view */}
                {activeSubTab === 'raw_json' && (
                  <div className="space-y-3 font-mono text-[10.5px] leading-relaxed text-zinc-400 animate-fade-in">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                      <span className="text-zinc-500 uppercase text-[9.5px]">Structured Model Response</span>
                      <span className="text-[9.5px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">JSON OBJECT</span>
                    </div>
                    <pre className="whitespace-pre-wrap bg-[#040405] p-4 rounded-lg border border-zinc-900/80 text-emerald-400 max-h-96 overflow-y-auto scrollbar select-text">
                      {JSON.stringify(evaluationResult.response, null, 2)}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="bg-zinc-900/50 p-4 rounded-full border border-zinc-800/80 text-zinc-600 animate-pulse">
                  <Terminal className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-widest">Awaiting Live Interrogation</h4>
                  <p className="text-[10px] text-zinc-600 max-w-sm mx-auto mt-1 leading-relaxed">
                    Select one of the scenario templates above or write a custom payment intent. Click the evaluation trigger to watch the Gemini model perform real-time threat intelligence parsing!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="p-3.5 bg-zinc-900/40 border-t border-[#27272a] text-center font-mono text-[9px] text-zinc-500">
            CONNECTION ENCRYPTED (AES-GCM-256) | INTERROGATION NODE: gemini-3.5-flash
          </div>
        </div>
      </div>
    </div>
  );
}
