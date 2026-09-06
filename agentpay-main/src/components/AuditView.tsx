import React, { useState } from 'react';
import {
  FileText,
  Search,
  SlidersHorizontal,
  Download,
  AlertTriangle,
  Info,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { AuditLog } from '../types';

interface AuditViewProps {
  logs: AuditLog[];
}

export default function AuditView({ logs }: AuditViewProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const filteredLogs = logs.filter(log => {
    const matchSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      (log.agentId && log.agentId.toLowerCase().includes(search.toLowerCase())) ||
      (log.transactionId && log.transactionId.toLowerCase().includes(search.toLowerCase()));

    const matchSeverity = !severityFilter || log.severity === severityFilter;

    return matchSearch && matchSeverity;
  });

  const handleExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(filteredLogs, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `apf_immutable_audit_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl font-bold font-display text-white tracking-tight">Immutable Audit Log</h2>
          <p className="text-xs text-zinc-400">Append-only compliance ledger. Records cryptographic proof of every firewall evaluation block.</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-[#0c0c0e] hover:bg-zinc-900 border border-[#27272a] hover:border-zinc-700 text-zinc-300 text-xs font-semibold px-4 py-2 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer self-start sm:self-center"
        >
          <Download className="h-4 w-4 text-zinc-400" />
          <span>Export Audit (JSON)</span>
        </button>
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#0c0c0e] p-3.5 rounded-xl border border-[#27272a]">
        <div className="sm:col-span-8 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search logs by action keyword, Agent ID, Correlation ID, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg pl-9 pr-3 py-2 text-zinc-200 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full text-xs bg-[#18181b] border border-[#27272a] rounded-lg px-3 py-2 text-zinc-200 font-mono focus:outline-none cursor-pointer"
          >
            <option value="">All Severity Grades</option>
            <option value="info">INFO GRADES</option>
            <option value="warning">WARNING GRADES</option>
            <option value="critical">CRITICAL ALERTS</option>
          </select>
        </div>
      </div>

      {/* Log Feed block */}
      <div className="glass-card p-4 rounded-xl border border-[#27272a] bg-[#0c0c0e]/60 shadow-xl space-y-3 font-mono text-[11px] leading-relaxed">
        {filteredLogs.length > 0 ? (
          <div className="space-y-2.5 divide-y divide-zinc-900">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="pt-2.5 first:pt-0 flex flex-col md:flex-row md:items-start justify-between space-y-2 md:space-y-0 text-zinc-300 hover:bg-zinc-900/10 transition-all rounded px-2"
              >
                <div className="flex items-start space-x-3">
                  {/* Indicator Icon based on severity */}
                  <div className={`p-1.5 rounded-md mt-0.5 ${
                    log.severity === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/15' :
                    log.severity === 'warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' :
                    'bg-zinc-800 text-zinc-400'
                  }`}>
                    {log.severity === 'critical' ? <ShieldAlert className="h-4.5 w-4.5" /> :
                     log.severity === 'warning' ? <AlertTriangle className="h-4.5 w-4.5" /> :
                     <Info className="h-4.5 w-4.5" />}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="font-bold text-white text-[11.5px]">{log.action}</span>
                      <span className="text-[9px] text-zinc-500">[{log.id}]</span>
                      {log.agentId && (
                        <span className="text-[9.5px] bg-zinc-900 border border-[#27272a] px-1 py-0.2 rounded text-zinc-400">
                          Agent: {log.agentId}
                        </span>
                      )}
                      {log.transactionId && (
                        <span className="text-[9.5px] bg-blue-500/5 border border-blue-500/10 px-1 py-0.2 rounded text-blue-400 font-bold">
                          Tx: {log.transactionId}
                        </span>
                      )}
                    </div>
                    <p className="text-zinc-400 mt-1 max-w-4xl leading-relaxed">{log.details}</p>
                  </div>
                </div>

                {/* Timestamp */}
                <div className="text-right text-[10px] text-zinc-500 whitespace-nowrap pl-4">
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-zinc-500">
            No audit records match the active telemetry filter query.
          </div>
        )}
      </div>
    </div>
  );
}
