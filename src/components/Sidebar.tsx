import React from 'react';
import {
  ShieldAlert,
  Users,
  Sliders,
  CreditCard,
  CheckSquare,
  Globe,
  Terminal,
  BarChart3,
  FileText,
  Settings,
  ShieldCheck,
  UserCheck,
  Sparkles
} from 'lucide-react';
import { SystemSettings } from '../types';
import { hasPermission } from '../lib/permissions';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  settings: SystemSettings;
  user: { name: string; email: string; role: string };
  onRoleChange: (role: string) => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  settings,
  user,
  onRoleChange,
  onLogout
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Security Dashboard', icon: BarChart3 },
    { id: 'ai-lab', name: 'Gemini Threat Lab', icon: Sparkles },
    { id: 'agents', name: 'AI Agents Register', icon: Users },
    { id: 'policies', name: 'Policy Builder', icon: Sliders },
    { id: 'transactions', name: 'Transaction Grid', icon: CreditCard },
    { id: 'approvals', name: 'Approval Queue', icon: CheckSquare },
    { id: 'merchant-trust', name: 'Merchant Trust Center', icon: Globe },
    { id: 'live-monitor', name: 'SIEM Live Monitor', icon: Terminal },
    { id: 'analytics', name: 'Deep Analytics', icon: BarChart3 },
    { id: 'audit', name: 'Immutable Audit Trail', icon: FileText },
    { id: 'settings', name: 'Firewall Settings', icon: Settings }
  ];

  const filteredMenuItems = menuItems.filter(item => hasPermission(user.role, 'VIEW_TAB', item.id));

  return (
    <aside className="w-68 bg-[#0c0c0e] border-r border-[#27272a] flex flex-col h-screen fixed left-0 top-0 text-zinc-300 select-none z-10">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#27272a] flex items-center space-x-3 bg-[#0c0c0e]">
        <div className="bg-blue-600/10 p-2 rounded-lg border border-blue-500/30">
          <ShieldAlert className="h-6 w-6 text-blue-400" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-white uppercase font-display">
            APF Sentinel
          </h1>
          <p className="text-[10px] text-zinc-500 font-mono">
            AI PAYMENT FIREWALL
          </p>
        </div>
      </div>

      {/* Firewall Integrity Status */}
      <div className="px-4 py-3 bg-[#09090b] border-b border-[#27272a]/50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {settings.emergencyKillSwitch ? (
            <>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-[10px] font-mono font-bold text-red-400 tracking-wider">
                SHUTDOWN ENGAGED
              </span>
            </>
          ) : settings.simulationMode ? (
            <>
              <span className="flex h-2 w-2 relative">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-400 tracking-wider">
                OBSERVE ONLY MODE
              </span>
            </>
          ) : (
            <>
              <span className="flex h-2 w-2 relative">
                <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-wider">
                ACTIVE SHIELD ON
              </span>
            </>
          )}
        </div>
        <div className="text-[9px] font-mono bg-zinc-800/80 px-1.5 py-0.5 rounded text-zinc-400 border border-[#27272a]">
          v1.0.0
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar">
        <p className="text-[9px] font-bold text-zinc-500 uppercase px-2 py-1.5 tracking-wider font-mono">
          Security Operations
        </p>
        {filteredMenuItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 font-semibold'
                  : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-zinc-500 group-hover:text-white'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Interactive RBAC Switcher Profile Card */}
      <div className="p-4 border-t border-[#27272a] bg-[#0c0c0e]">
        <div className="flex items-center space-x-2.5 mb-3">
          <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-blue-400">
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-semibold text-white truncate font-display">{user.name}</h4>
            <p className="text-[10px] text-zinc-400 font-mono truncate">{user.email}</p>
          </div>
        </div>

        {/* Role Select Dropdown */}
        <div className="relative">
          <label className="text-[9px] font-mono text-zinc-500 flex items-center space-x-1 uppercase mb-0.5">
            <UserCheck className="h-2.5 w-2.5" />
            <span>Active Firewalled Role (RBAC)</span>
          </label>
          <p className="text-[8.5px] text-zinc-500 font-mono mb-1.5 leading-tight">
            (Changing roles triggers a secure logout to re-authenticate)
          </p>
          <select
            value={user.role}
            onChange={() => {
              // Securely logs out user so they must authenticate with the password of the targeted role
              onLogout();
            }}
            className="w-full text-[10.5px] bg-[#18181b] border border-[#27272a] rounded px-2.5 py-1.5 text-zinc-300 font-mono focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="Administrator">Administrator (Read/Write/Revoke)</option>
            <option value="Finance Manager">Finance Manager (Approvals/Audit)</option>
            <option value="Security Analyst">Security Analyst (SIEM/Rules)</option>
            <option value="Viewer">Viewer (Read-Only Safeguard)</option>
          </select>
        </div>

        {/* Secure Logout Action */}
        <button
          onClick={onLogout}
          className="mt-3.5 w-full bg-red-950/10 hover:bg-red-950/20 text-red-400 text-[10.5px] font-mono font-bold py-1.5 px-3 rounded border border-red-500/20 hover:border-red-500/40 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>SECURE SYSTEM LOGOUT</span>
        </button>
      </div>
    </aside>
  );
}
