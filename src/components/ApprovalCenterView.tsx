import React, { useState } from 'react';
import {
  CheckSquare,
  ShieldAlert,
  Check,
  X,
  Clock,
  UserCheck,
  Sparkles,
  AlertTriangle,
  Globe,
  DollarSign
} from 'lucide-react';
import { ApprovalRequest } from '../types';
import { hasPermission } from '../lib/permissions';

interface ApprovalCenterViewProps {
  approvals: ApprovalRequest[];
  onResolveApproval: (id: string, status: 'approve' | 'reject') => Promise<void>;
  userRole: string;
  emergencyKillSwitch?: boolean;
}

export default function ApprovalCenterView({
  approvals,
  onResolveApproval,
  userRole,
  emergencyKillSwitch = false
}: ApprovalCenterViewProps) {
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    if (emergencyKillSwitch) {
      alert('Firewall Lockdown: The dual-signature queue is frozen during shutdown.');
      return;
    }
    // Validate RBAC
    if (!hasPermission(userRole, 'APPROVE_TRANSACTION')) {
      alert(`RBAC Unauthorized: Your role '${userRole}' does not possess authorization signatures. Administrators or Finance Managers are required.`);
      return;
    }

    setProcessingId(id);
    setErrorText(null);
    try {
      await onResolveApproval(id, action);
    } catch (err: any) {
      setErrorText(err.message || 'An unexpected error occurred during resolution.');
    } finally {
      setProcessingId(null);
    }
  };

  const pendingList = approvals.filter(a => a.status === 'pending');
  const resolvedList = approvals.filter(a => a.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-white tracking-tight">Human Approval Queue</h2>
        <p className="text-xs text-zinc-400">Manual review console. Authorize, hold, or revoke AI-initiated financial workflows.</p>
      </div>

      {emergencyKillSwitch && (
        <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center space-x-3 text-red-400 animate-pulse">
          <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="text-xs font-mono">
            <span className="font-bold">SYSTEM LOCKDOWN:</span> DUAL-SIGNATURE QUEUE IS DORMANT. Active clearance tokens are frozen during firewall emergency shutdown.
          </div>
        </div>
      )}

      {/* Error Notice */}
      {errorText && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-lg flex items-start space-x-2.5 font-mono">
          <ShieldAlert className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <div>
            <strong className="text-red-300">AUTHORIZATION ABORTED:</strong> {errorText}
          </div>
        </div>
      )}

      {/* Role Notice */}
      {!hasPermission(userRole, 'APPROVE_TRANSACTION') && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs p-3.5 rounded-lg flex items-start space-x-2.5 font-mono">
          <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <div>
            <strong>RBAC Safe Mode Active:</strong> Your current selected active role is <span className="font-bold underline">{userRole}</span>.
            You do not possess manual signing certificates. Switch to <span className="font-bold underline text-white">Administrator</span> or <span className="font-bold underline text-white">Finance Manager</span> in the sidebar to test dual-signature overrides.
          </div>
        </div>
      )}

      {/* Grid containing pending approvals */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider flex items-center space-x-1.5">
          <Clock className="h-4 w-4 text-amber-500" />
          <span>Pending Security Sign-Offs ({emergencyKillSwitch ? 0 : pendingList.length})</span>
        </h3>

        {emergencyKillSwitch ? (
          <div className="glass-card p-8 rounded-xl border border-red-950/30 text-center space-y-2 opacity-65 bg-red-950/5">
            <span className="text-2xl text-red-400">🚨</span>
            <p className="text-xs font-semibold text-red-400">Approval Queue Offline</p>
            <p className="text-[10px] text-zinc-500">Firewall shutdown active. All signing channels are de-energized.</p>
          </div>
        ) : pendingList.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingList.map((app) => (
              <div
                key={app.id}
                className="glass-card p-5 rounded-xl border border-[#27272a] hover:border-amber-500/20 transition-all flex flex-col justify-between space-y-4"
              >
                {/* Header info */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/15 font-bold">
                      HELD REVIEW REQ
                    </span>
                    <h4 className="text-sm font-semibold text-white mt-2 font-display">{app.merchantName}</h4>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5">Enforcing Agent: {app.agentName} ({app.agentId})</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="text-lg font-bold text-white">${app.amount.toFixed(2)}</p>
                    <p className="text-[9.5px] text-zinc-500">{new Date(app.requestedAt).toLocaleTimeString()}</p>
                  </div>
                </div>

                {/* Purpose and review reason */}
                <div className="space-y-2 bg-[#09090b] p-3 rounded-lg border border-[#27272a] text-xs font-mono">
                  <p className="text-zinc-400"><strong className="text-zinc-500">Task Intent:</strong> {app.purpose}</p>
                  <p className="text-amber-400 mt-1.5 leading-relaxed">
                    <strong className="text-amber-500">Review Trigger:</strong> {app.reason}
                  </p>
                </div>

                {/* Score meters */}
                <div className="grid grid-cols-2 gap-3 text-center font-mono text-[10.5px]">
                  <div className="bg-[#09090b]/40 p-2 rounded border border-[#27272a]">
                    <span className="text-[8.5px] text-zinc-500 uppercase">Risk Level</span>
                    <p className={`font-bold text-xs mt-0.5 ${app.riskScore > 60 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {app.riskScore}%
                    </p>
                  </div>
                  <div className="bg-[#09090b]/40 p-2 rounded border border-[#27272a]">
                    <span className="text-[8.5px] text-zinc-500 uppercase">Merchant Trust</span>
                    <p className="font-bold text-emerald-400 text-xs mt-0.5">
                      {app.merchantTrustScore}/100
                    </p>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex space-x-2 border-t border-[#27272a]/60 pt-3">
                  <button
                    onClick={() => handleAction(app.id, 'approve')}
                    disabled={processingId === app.id || emergencyKillSwitch}
                    className={`flex-1 text-xs font-bold py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1 ${emergencyKillSwitch ? 'bg-zinc-800 text-zinc-500 border border-zinc-900 cursor-not-allowed opacity-50' : 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer hover:shadow-lg hover:shadow-blue-950/10'}`}
                  >
                    <Check className="h-4 w-4" />
                    <span>{emergencyKillSwitch ? 'QUEUE FROZEN' : processingId === app.id ? 'Signing...' : 'Approve Settlement'}</span>
                  </button>
                  <button
                    onClick={() => handleAction(app.id, 'reject')}
                    disabled={processingId === app.id || emergencyKillSwitch}
                    className={`flex-1 text-xs font-bold py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-1 ${emergencyKillSwitch ? 'bg-zinc-900 text-zinc-600 border border-zinc-950 cursor-not-allowed opacity-40' : 'bg-red-600/10 hover:bg-red-600 border border-red-500/20 hover:border-red-500 text-red-400 hover:text-white cursor-pointer'}`}
                  >
                    <X className="h-4 w-4" />
                    <span>{emergencyKillSwitch ? 'QUEUE FROZEN' : 'Cancel Signature'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 rounded-xl border border-[#27272a] text-center space-y-2">
            <span className="text-2xl">🛡️</span>
            <p className="text-xs font-semibold text-white">Manual Review Queue is Clean</p>
            <p className="text-[10px] text-zinc-500">Zero holds active. All agents behaving within assigned budgets.</p>
          </div>
        )}
      </div>

      {/* Historical logs resolved */}
      <div className="space-y-4 pt-4 border-t border-[#27272a]/60">
        <h3 className="text-xs font-semibold font-mono text-zinc-500 uppercase tracking-wider flex items-center space-x-1.5">
          <UserCheck className="h-4 w-4 text-zinc-400" />
          <span>Recently Resolved Review Decisions ({resolvedList.length})</span>
        </h3>

        {resolvedList.length > 0 ? (
          <div className="space-y-2">
            {resolvedList.map((app) => (
              <div
                key={app.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-zinc-900/30 border border-[#27272a] text-xs space-y-2 sm:space-y-0"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white">{app.merchantName}</span>
                    <span className={`text-[8.5px] font-mono font-bold uppercase px-1 rounded ${
                      app.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' : 'bg-red-500/10 text-red-400 border border-red-500/15'
                    }`}>
                      {app.status === 'approved' ? 'RELEASED' : 'REVOKED'}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                    Authorized Agent: {app.agentName} | Resolved by {app.resolvedBy}
                  </p>
                </div>

                <div className="text-right font-mono sm:pl-4">
                  <p className="font-bold text-white">${app.amount.toFixed(2)}</p>
                  {app.resolvedAt && (
                    <p className="text-[9px] text-zinc-500">{new Date(app.resolvedAt).toLocaleTimeString()}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[10px] text-zinc-500 italic font-mono">No historical dual authorizations recorded in current buffer.</p>
        )}
      </div>
    </div>
  );
}
