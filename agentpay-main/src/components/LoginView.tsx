import React, { useState } from 'react';
import { ShieldAlert, Lock, User, Eye, EyeOff, Check, Server, Terminal, Key } from 'lucide-react';
import { loginUser } from '../lib/api-client';

interface LoginViewProps {
  onLoginSuccess: (userData: { name: string; email: string; role: string; organization?: string }) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please provide both username and password.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await loginUser(username.trim(), password.trim());
      if (res.success && res.user) {
        onLoginSuccess(res.user);
      } else {
        setError(res.message || 'Authentication rejected by security firewall.');
      }
    } catch (err: any) {
      setError(err.message || 'System connection failure. Verify database status.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-configured database credentials quick-fill helper
  const handleQuickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  const dbCredentials = [
    { u: 'admin', p: 'admin123', role: 'Administrator', desc: 'Full Read/Write, system configurations, revoking keys' },
    { u: 'finance', p: 'finance123', role: 'Finance Manager', desc: 'Manual transaction dual-signature approvals & spent grids' },
    { u: 'security', p: 'security123', role: 'Security Analyst', desc: 'Policy rule building, AI status toggling, and SIEM logs' },
    { u: 'viewer', p: 'viewer123', role: 'Viewer', desc: 'Read-only access to charts, trust centers, and immutable logs' }
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#09090b] relative overflow-hidden px-4 select-none font-sans">
      {/* Decorative cyber grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Visual cybernetic accent glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 space-y-6">
        {/* Brand Identity */}
        <div className="text-center space-y-2">
          <div className="mx-auto bg-blue-600/10 w-14 h-14 rounded-2xl border border-blue-500/20 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.1)]">
            <ShieldAlert className="h-8 w-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-display">
              APF Sentinel Console
            </h1>
            <p className="text-xs text-zinc-400 font-mono mt-1">
              AI PAYMENT FIREWALL INTEGRATED DEPLOYMENT
            </p>
          </div>
        </div>

        {/* Main Terminal Gateway Card */}
        <div className="bg-[#0c0c0e] border border-[#27272a] rounded-2xl shadow-2xl p-6 lg:p-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500/10 via-blue-500/60 to-blue-500/10" />

          <div className="flex items-center justify-between mb-6 border-b border-[#27272a]/60 pb-3">
            <span className="text-[10px] font-mono font-bold text-blue-400 tracking-wider flex items-center gap-1.5">
              <Terminal className="h-3 w-3 animate-pulse" />
              AUTHENTICATION GATEWAY
            </span>
            <span className="text-[9px] font-mono text-zinc-500">
              SYS-STATUS: DEPLOYED_SECURE
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-lg text-xs leading-relaxed flex gap-2.5">
                <span className="font-bold">❌</span>
                <span>{error}</span>
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <User className="h-3 w-3 text-zinc-500" />
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter credential ID (e.g. admin)"
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3.5 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-3 w-3 text-zinc-500" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg pl-3.5 pr-10 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                  disabled={isLoading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/40 text-white text-xs font-mono font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 border border-blue-500/30 cursor-pointer shadow-[0_4px_12px_rgba(59,130,246,0.2)]"
            >
              {isLoading ? (
                <>
                  <span className="h-3.5 w-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>AUTHORIZING SIGNATURE...</span>
                </>
              ) : (
                <>
                  <Key className="h-3.5 w-3.5" />
                  <span>DECRYPT & SECURE ACCESS</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Database Stored Credentials Pre-sets */}
        <div className="bg-[#0c0c0e]/60 border border-[#27272a]/80 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-1.5 border-b border-[#27272a]/60 pb-2">
            <Server className="h-3.5 w-3.5 text-blue-400" />
            <h3 className="text-[11px] font-mono font-bold text-zinc-300 tracking-wider">
              ACTIVE FIREWALL DATABASE CREDENTIAL MATRIX
            </h3>
          </div>
          
          <div className="grid grid-cols-1 gap-2 text-[10.5px]">
            {dbCredentials.map((cred) => (
              <div
                key={cred.u}
                onClick={() => handleQuickFill(cred.u, cred.p)}
                className="group p-2.5 rounded-lg bg-[#18181b]/30 hover:bg-[#18181b] border border-[#27272a]/40 hover:border-blue-500/30 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-1.5"
                title="Click to auto-fill credential fields"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-zinc-200 group-hover:text-blue-400 transition-colors">
                      {cred.u}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 font-semibold border border-zinc-700/60 font-mono">
                      {cred.role}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-zinc-500 leading-tight">
                    {cred.desc}
                  </p>
                </div>
                <div className="text-[9px] font-mono bg-blue-500/5 text-blue-400 border border-blue-500/10 px-2 py-1 rounded self-start md:self-auto group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center gap-1">
                  <span>Pass: {cred.p}</span>
                  <Check className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
