import React, { useState } from 'react';
import {
  Globe,
  ShieldCheck,
  ShieldAlert,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Activity,
  FileText
} from 'lucide-react';

export default function MerchantTrustView() {
  const [domain, setDomain] = useState('openai.com');
  const [isLoading, setIsLoading] = useState(false);
  const [trustData, setTrustData] = useState<any>({
    id: 'mer_02openai',
    name: 'OpenAI API Platform',
    domain: 'openai.com',
    trustScore: 95,
    httpsEnabled: true,
    sslCertValid: true,
    domainAgeYears: 9,
    threatIntelFlagged: false,
    threatIntelDetails: 'Verified commercial technology vendor. Clean indices across all monitored DNS feeds.',
    historicalPurchasesCount: 1250,
    historicalFraudCount: 0,
    category: 'AI Services'
  });

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch(`/api/merchant/trust-score/${domain}`);
      if (res.ok) {
        const data = await res.json();
        setTrustData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreset = async (dom: string) => {
    setDomain(dom);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/merchant/trust-score/${dom}`);
      if (res.ok) {
        const data = await res.json();
        setTrustData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const presets = [
    { dom: 'aws.amazon.com', label: 'Amazon Web Services', icon: '☁️' },
    { dom: 'openai.com', label: 'OpenAI Plat', icon: '🤖' },
    { dom: 'supervps-china.xyz', label: 'Shadowy Proxy Node', icon: '🚨' },
    { dom: 'giftsgalore.com', label: 'Gifts Boutique', icon: '🎁' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">Merchant Trust Center</h2>
        <p className="text-xs text-zinc-400">DNS scanning, TLS certification checks, semantic mismatch detection, and reputation feeds.</p>
      </div>

      {/* Domain Input */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="glass-card p-5 rounded-xl border border-[#27272a] lg:col-span-4 space-y-4">
          <h3 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider">Investigate Merchant</h3>

          <form onSubmit={handleScan} className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="Enter merchant domain (e.g. stripe.com)..."
              className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg pl-9 pr-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 font-mono"
            />
            <button
              type="submit"
              className="mt-3 w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2 rounded-lg transition-all cursor-pointer shadow-lg shadow-blue-900/10"
            >
              Scan Domain Registry
            </button>
          </form>

          {/* Quick presets */}
          <div className="space-y-2 border-t border-[#27272a]/60 pt-3">
            <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">Pre-Loaded Presets</span>
            <div className="space-y-1.5">
              {presets.map((p, pi) => (
                <button
                  key={pi}
                  onClick={() => loadPreset(p.dom)}
                  className="w-full flex items-center justify-between text-left p-2 bg-zinc-900/40 border border-[#27272a] hover:border-zinc-700 rounded-lg transition-all text-xs font-mono cursor-pointer"
                >
                  <span className="text-zinc-300 truncate">
                    <span className="mr-2">{p.icon}</span>
                    {p.dom}
                  </span>
                  <span className="text-[9px] text-zinc-500 font-bold">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scan Results breakdown */}
        <div className="glass-card p-6 rounded-xl border border-[#27272a] lg:col-span-8 flex flex-col justify-between min-h-[350px]">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-2 text-zinc-500 font-mono text-xs">
              <Activity className="h-8 w-8 text-blue-400 animate-spin" />
              <span>LAUNCHING RADAR DEEP QUERY...</span>
              <span className="text-[10px] text-zinc-600">Checking SSL, WHOIS Registry, Threat list feeds</span>
            </div>
          ) : trustData ? (
            <div className="space-y-5">
              {/* Trust gauge block */}
              <div className="flex items-start justify-between border-b border-[#27272a]/80 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white font-display">{trustData.name}</h3>
                  <p className="text-xs text-blue-400 font-mono mt-0.5">{trustData.domain}</p>
                  <span className="text-[9px] font-mono bg-zinc-800 text-zinc-400 border border-[#27272a] px-1.5 py-0.5 rounded uppercase font-bold mt-2 inline-block">
                    {trustData.category}
                  </span>
                </div>

                <div className="text-center">
                  <div className={`text-4xl font-extrabold font-mono tracking-tight ${
                    trustData.trustScore > 80 ? 'text-blue-400' : trustData.trustScore > 40 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {trustData.trustScore}
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono uppercase font-bold">TRUST INDEX</span>
                </div>
              </div>

              {/* Security signals grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                {/* Signal 1 */}
                <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] space-y-1">
                  <p className="text-zinc-500 uppercase text-[8px] font-bold">HTTPS Encryption</p>
                  <div className="flex items-center space-x-1.5 text-white">
                    {trustData.httpsEnabled ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-blue-400" />
                        <span className="text-blue-400 font-bold">VERIFIED</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4 text-red-400" />
                        <span className="text-red-400 font-bold">UNENCRYPTED</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Signal 2 */}
                <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] space-y-1">
                  <p className="text-zinc-500 uppercase text-[8px] font-bold">WHOIS Domain Age</p>
                  <div className="flex items-center space-x-1.5 text-white">
                    <Clock className="h-4 w-4 text-blue-400" />
                    <span className="font-bold">{trustData.domainAgeYears} Year(s)</span>
                  </div>
                </div>

                {/* Signal 3 */}
                <div className="p-3 bg-[#09090b] rounded-lg border border-[#27272a] space-y-1">
                  <p className="text-zinc-500 uppercase text-[8px] font-bold">Threat Reputations</p>
                  <div className="flex items-center space-x-1.5 text-white">
                    {trustData.threatIntelFlagged ? (
                      <>
                        <AlertTriangle className="h-4 w-4 text-red-400" />
                        <span className="text-red-400 font-bold">FLAGGED RED</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4 text-blue-400" />
                        <span className="text-blue-400 font-bold">REPUTABLE CLEAN</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Threat intelligence explanation */}
              <div className="p-3.5 bg-[#09090b] border border-[#27272a] rounded-lg text-xs space-y-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold flex items-center space-x-1">
                  <FileText className="h-3.5 w-3.5 text-blue-400" />
                  <span>DNS Threat Intel Feed Log</span>
                </span>
                <p className="text-zinc-300 font-sans leading-relaxed">{trustData.threatIntelDetails}</p>
              </div>

              {/* Organization stats confidence */}
              <div className="grid grid-cols-2 gap-3 text-center font-mono text-[10.5px]">
                <div className="p-3 bg-[#09090b]/40 rounded border border-[#27272a]">
                  <span className="text-zinc-500 uppercase text-[8px]">Monitored successful Txs</span>
                  <p className="text-base text-white font-bold mt-1">+{trustData.historicalPurchasesCount}</p>
                </div>
                <div className="p-3 bg-[#09090b]/40 rounded border border-[#27272a]">
                  <span className="text-zinc-500 uppercase text-[8px]">Disputed chargebacks</span>
                  <p className={`text-base font-bold mt-1 ${trustData.historicalFraudCount > 0 ? 'text-red-400' : 'text-blue-400'}`}>
                    {trustData.historicalFraudCount}
                  </p>
                </div>
              </div>

              {/* Strategic firewall advice */}
              <div className={`p-4 rounded-xl border text-xs flex items-start space-x-3 ${
                trustData.trustScore > 80 ? 'bg-blue-500/5 border-blue-500/10 text-blue-400' :
                trustData.trustScore > 40 ? 'bg-amber-500/5 border-amber-500/10 text-amber-400' :
                'bg-red-500/5 border-red-500/10 text-red-400'
              }`}>
                <div className="mt-0.5">
                  {trustData.trustScore > 80 ? <ThumbsUp className="h-5 w-5" /> : <ThumbsDown className="h-5 w-5" />}
                </div>
                <div>
                  <h4 className="font-semibold uppercase tracking-wider font-display">
                    {trustData.trustScore > 80 ? 'Sentinel Pre-Approved Merchant' :
                     trustData.trustScore > 40 ? 'Conditional Review Required' :
                     'High Threat Intelligence Alarm'}
                  </h4>
                  <p className="text-zinc-300 mt-1 font-sans leading-relaxed">
                    {trustData.trustScore > 80 ? 'This merchant is an established corporate technology provider with verified credentials. Automated payment intents from authorized AI agents are clear to proceed instantly.' :
                     trustData.trustScore > 40 ? 'Merchant displays adequate encryption but lacks recurring transactional patterns within your organization, or exhibits semantic mismatch. Double authorization threshold will be lowered to enforce human verification.' :
                     'Threat feed triggers active phishing alerts or malicious shell hosting activity on this domain. The firewall will instantly drop signature requests to this endpoint.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-500">
              <p className="text-xs">No scan recorded.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
