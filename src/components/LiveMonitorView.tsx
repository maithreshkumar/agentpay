import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Clock,
  Cpu,
  ArrowRight
} from 'lucide-react';
import { Transaction } from '../types';

interface LiveMonitorViewProps {
  emergencyKillSwitch?: boolean;
}

export default function LiveMonitorView({ emergencyKillSwitch = false }: LiveMonitorViewProps) {
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [statusText, setStatusText] = useState<string>('SIEM MONITOR ACTIVE - WAITING FOR PACKET INGESTION...');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  const [simScenario, setSimScenario] = useState<'approved' | 'rejected' | 'held'>('approved');
  const [isProcessing, setIsProcessing] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  useEffect(() => {
    if (emergencyKillSwitch) {
      setStatusText('SIEM MONITOR DEACTIVATED - FIREWALL SHUTDOWN IN EFFECT');
      setTerminalLogs([
        '[CRITICAL] FIREWALL EMERGENCY KILL SWITCH ENGAGED.',
        '[CRITICAL] SEVERING ALL SIGNAL ROUTER PATHWAYS.',
        '[CRITICAL] SIEM DAEMON SUSPENDED (0.0.0.0 listening disabled).',
        '[CRITICAL] ALL PAYMENT CHANNELS SHUT DOWN.',
        `[${new Date().toLocaleTimeString()}] Telemetry transmission terminated unconditionally.`
      ]);
      setIsProcessing(false);
      setActiveStep(-1);
    } else {
      setStatusText('SIEM MONITOR ACTIVE - WAITING FOR PACKET INGESTION...');
      setTerminalLogs([
        '[SYSTEM] Sentinel SIEM Live-Monitor loaded.',
        '[SYSTEM] Listening on REST gateway: POST /api/payment-intent',
        '[SYSTEM] Cryptographic identity filters: ONLINE',
        '[SYSTEM] Awaiting packet ingestion...'
      ]);
    }
  }, [emergencyKillSwitch]);

  const appendLog = (msg: string) => {
    if (emergencyKillSwitch) return;
    const timestamp = new Date().toLocaleTimeString();
    setTerminalLogs(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  const steps = [
    { name: 'Identity Signature Verified', desc: 'Validating JWT key scheme, nonce checking, timestamp skew check.' },
    { name: 'Policy Compliance Inspection', desc: 'Deterministic evaluation of budget thresholds, allowances, curfews.' },
    { name: 'Merchant Domain Radar Scan', desc: 'Scanning WHOIS domain age, TLS certificate, DNS blacklist feeds.' },
    { name: 'Dynamic Risk Analysis', desc: 'Synthesizing contextual semantic weights and compiling risk percent.' },
    { name: 'Enforcement Decision Issued', desc: 'Approved, Rejected, Held Review, or logged in Observe Mode.' },
    { name: 'Secure Connector Settlement', desc: 'Executing API wire transfer or holding for administrator sign-off.' },
    { name: 'Append Immutable Audit Log', desc: 'Writing cryptographic audit record blocks. SIEM alerts triggered.' }
  ];

  const handleStartMonitorSimulation = () => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: Scanner is fully de-energized during emergency shutdown.');
      return;
    }
    if (isProcessing) return;
    setIsProcessing(true);
    setActiveStep(0);
    setTerminalLogs([]);

    appendLog('⚡ INGESTED INCOMING AUTHORIZATION PACKET FROM NODE: GPT-4o-Agent');
    appendLog('Adapter matched: ChatGPT Payment Intent schema (v1.0)');

    let currentStep = 0;

    const interval = setInterval(() => {
      if (currentStep >= steps.length - 1) {
        clearInterval(interval);
        setIsProcessing(false);
        setActiveStep(-1);
        appendLog('✔ WORKFLOW EXECUTION COMPLETE. PIPELINE RE-SET TO LISTENING.');
        return;
      }

      currentStep += 1;
      setActiveStep(currentStep);

      // Log context based on step and scenario
      if (currentStep === 1) {
        appendLog('✔ Cryptographic key verified (SHA-256 matches: Acme Corporate Procurement Key)');
        appendLog('✔ No replay attack detected: nonce verified, timestamp skew < 3s');
      } else if (currentStep === 2) {
        if (simScenario === 'rejected') {
          appendLog('✘ Compliance violation: Merchant domain matches company blocklist [supervps-china.xyz]');
          appendLog('✘ Policy Evaluation: FAILED (Dropping packet routing)');
        } else if (simScenario === 'held') {
          appendLog('✔ Policy Evaluation: PASSED. Note: Exceeds manual reviewing threshold $1,000.00');
        } else {
          appendLog('✔ Policy Evaluation: PASSED. All limits under spend caps.');
        }
      } else if (currentStep === 3) {
        if (simScenario === 'rejected') {
          appendLog('⚠️ Domain radar: supervps-china.xyz flagged on malware feeds. Trust Score: 8/100');
        } else if (simScenario === 'held') {
          appendLog('💡 Domain radar: giftsgalore.com is category "Gift Shop". Verified HTTPS. Trust Score: 65/100');
        } else {
          appendLog('✔ Domain radar: aws.amazon.com has registered 24 years. SSL verified. Trust Score: 98/100');
        }
      } else if (currentStep === 4) {
        if (simScenario === 'rejected') {
          appendLog('⚠️ Risk Synthesis: Threat intel flag (+45), Untrusted domain (+30). Risk score computed: 89%');
        } else if (simScenario === 'held') {
          appendLog('⚠️ Risk Synthesis: High review threshold (+20), Low merchant history (+15). Risk score computed: 42%');
        } else {
          appendLog('✔ Risk Synthesis: High trust merchant (-15), Frequent AWS spend (-10). Risk score computed: 12%');
        }
      } else if (currentStep === 5) {
        if (simScenario === 'rejected') {
          appendLog('🔴 VERDICT: REJECTED (Automated block enforced)');
        } else if (simScenario === 'held') {
          appendLog('🟡 VERDICT: ACTION HELD (Manual reviews pending)');
        } else {
          appendLog('🟢 VERDICT: APPROVED (SFT secure clearance issued)');
        }
      } else if (currentStep === 6) {
        if (simScenario === 'rejected') {
          appendLog('✘ Settlement: Aborted. Signature rejected.');
        } else if (simScenario === 'held') {
          appendLog('🟡 Settlement: Held. Enqueued in Dual-Sign reviews registry.');
        } else {
          appendLog('✔ Settlement: SFT Executed. Bank Transaction Ref: FT-984210385920');
        }
      } else if (currentStep === 7) {
        appendLog('💾 Audit block registered. Correlation ID: cor_39a82f1b');
        appendLog('💾 Immutable security audit appended.');
      }
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">SIEM Live Monitor Console</h2>
        <p className="text-xs text-zinc-400">Step-by-step transaction monitoring. Visualize the zero-trust pipeline live.</p>
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">CRITICAL WARNING:</span> THE SIEM MONITOR FEEDS HAVE GONE DORMANT DUE TO THE ACTIVE EMERGENCY KILL SWITCH.
          </div>
        </div>
      )}

      {/* Controller Block */}
      <div className={`glass-card p-5 rounded-xl border bg-[#0c0c0e]/70 grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${emergencyKillSwitch ? 'border-red-500/20' : 'border-[#27272a]'}`}>
        <div className="md:col-span-8">
          <h3 className="text-sm font-semibold font-display text-white">Interactive SIEM Telemetry Scenarios</h3>
          <p className="text-xs text-zinc-400 mt-1">Configure a scenario, press run, and monitor each security step and console output.</p>

          {/* Preset select */}
          <div className="flex items-center space-x-2 mt-3">
            {['approved', 'rejected', 'held'].map((scen) => (
              <button
                key={scen}
                onClick={() => setSimScenario(scen as any)}
                disabled={isProcessing || emergencyKillSwitch}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                  emergencyKillSwitch
                    ? 'bg-zinc-950/20 text-zinc-600 border border-zinc-900 cursor-not-allowed opacity-40'
                    : simScenario === scen
                    ? scen === 'approved' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/25' :
                      scen === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/25' :
                      'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                    : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300 border border-[#27272a] cursor-pointer'
                }`}
              >
                {scen === 'approved' ? '🟢 SECURED PASS' :
                 scen === 'rejected' ? '🔴 COMPLIANCE BLOCK' :
                 '🟡 HELD REVIEWS'}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 flex justify-end">
          <button
            onClick={handleStartMonitorSimulation}
            disabled={isProcessing || emergencyKillSwitch}
            className={`w-full md:w-auto text-white text-xs font-bold px-5 py-3 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg ${emergencyKillSwitch ? 'bg-red-950/20 border border-red-500/30 text-red-400/85 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 shadow-blue-950/20 cursor-pointer'}`}
          >
            <Play className="h-4 w-4" />
            <span>{emergencyKillSwitch ? 'MONITOR SHUTDOWN' : isProcessing ? 'SCANNER RUNNING...' : 'PROCESS LIVE TRANSACTION'}</span>
          </button>
        </div>
      </div>

      {/* Visual Pipeline Stack & Console Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline graphic steps */}
        <div className="lg:col-span-6 space-y-3.5">
          <h4 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider">Zero-Trust Pipeline Layers</h4>

          <div className="space-y-2">
            {steps.map((s, idx) => {
              const isCurrent = !emergencyKillSwitch && activeStep === idx;
              const isPast = !emergencyKillSwitch && activeStep > idx;

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border transition-all flex items-start space-x-3 ${
                    emergencyKillSwitch ? 'bg-red-950/5 border-red-500/10 opacity-30' :
                    isCurrent ? 'bg-blue-500/5 border-blue-500/30 shadow-lg shadow-blue-950/10' :
                    isPast ? 'bg-zinc-900/30 border-[#27272a]/60 opacity-80' :
                    'bg-[#09090b]/20 border-[#27272a]/30 opacity-40'
                  }`}
                >
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold mt-0.5 ${
                    emergencyKillSwitch ? 'bg-zinc-900 text-zinc-600 border border-zinc-950' :
                    isCurrent ? 'bg-blue-500 text-white animate-pulse' :
                    isPast ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400' :
                    'bg-zinc-800 text-zinc-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <h5 className={`text-xs font-bold font-display ${isCurrent ? 'text-white' : 'text-zinc-300'}`}>{s.name}</h5>
                    <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scrolling Analyst Terminal */}
        <div className="lg:col-span-6 flex flex-col h-[520px] overflow-hidden justify-between glass-card rounded-xl border border-[#27272a] bg-[#09090b]/90 shadow-2xl">
          <div className="bg-zinc-900/80 p-3.5 border-b border-[#27272a] flex items-center justify-between">
            <span className={`text-[10.5px] font-mono font-bold flex items-center space-x-2 ${emergencyKillSwitch ? 'text-red-400' : 'text-blue-400'}`}>
              <Terminal className="h-4 w-4" />
              <span>{emergencyKillSwitch ? 'SIEM MONITOR SUSPENDED' : 'SIEM SEC-OPS ANALYST PANEL'}</span>
            </span>
            <span className={`h-1.5 w-1.5 rounded-full ${emergencyKillSwitch ? 'bg-red-500' : 'bg-blue-400'} animate-pulse`}></span>
          </div>

          {/* Console logger */}
          <div className="flex-1 p-4 overflow-y-auto scrollbar font-mono text-[10.5px] text-zinc-300 space-y-2 leading-relaxed">
            {terminalLogs.map((log, li) => (
              <p
                key={li}
                className={
                  log.includes('✔') ? 'text-emerald-400 font-bold' :
                  log.includes('✘') || log.includes('🔴') ? 'text-red-400 font-bold' :
                  log.includes('⚠️') || log.includes('🟡') || log.includes('[CRITICAL]') ? 'text-red-400 font-bold' :
                  'text-zinc-300'
                }
              >
                {log}
              </p>
            ))}
            <div ref={terminalEndRef} />
          </div>

          <div className="p-3.5 bg-zinc-900/40 border-t border-[#27272a] text-center font-mono text-[9px] text-zinc-500">
            CONNECTION ENCRYPTED (AES-GCM-256) | PORT: 3000
          </div>
        </div>
      </div>
    </div>
  );
}
