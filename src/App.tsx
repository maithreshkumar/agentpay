import React, { useState, useEffect } from 'react';
import {
  Bell,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Play,
  Sliders,
  UserCheck,
  Check,
  ShieldAlert,
  LogOut
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import AiLabView from './components/AiLabView';
import AgentsView from './components/AgentsView';
import PoliciesView from './components/PoliciesView';
import TransactionsView from './components/TransactionsView';
import ApprovalCenterView from './components/ApprovalCenterView';
import MerchantTrustView from './components/MerchantTrustView';
import LiveMonitorView from './components/LiveMonitorView';
import AnalyticsView from './components/AnalyticsView';
import AuditView from './components/AuditView';
import SettingsView from './components/SettingsView';
import { hasPermission, ROLE_PERMISSIONS } from './lib/permissions';

import {
  AIAgent,
  Policy,
  Transaction,
  ApprovalRequest,
  AuditLog,
  Notification,
  SystemSettings,
  DashboardMetrics
} from './types';

import LoginView from './components/LoginView';
import {
  fetchDashboard,
  fetchAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  rotateAgentKey,
  fetchPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
  fetchTransactions,
  fetchApprovals,
  resolveApprovalRequest,
  fetchAuditLogs,
  fetchNotifications,
  readAllNotifications,
  fetchSettings,
  updateSettings,
  simulateAgentPayment,
  simulateUserLogin,
  fetchUnifiedSync,
  logoutUser
} from './lib/api-client';

export default function App() {
  // Navigation & User Context states
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
    organization?: string;
  } | null>(null);

  // Database models shared state
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [alerts, setAlerts] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    simulationMode: false,
    organizationName: 'Acme Cyber-Defense Corp',
    emergencyKillSwitch: false
  });

  // KPIs
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    todaySpend: 0,
    monthlySpend: 0,
    blockedCount: 0,
    pendingApprovalsCount: 0,
    connectedAgentsCount: 0,
    avgRiskScore: 15,
    avgMerchantTrust: 85
  });

  // Chart snap state
  const [chartData, setChartData] = useState<{
    dailySpendSeries: any[];
    merchantDistribution: any[];
    riskTrend: any[];
  }>({
    dailySpendSeries: [],
    merchantDistribution: [],
    riskTrend: []
  });

  // UI state
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Sync / Poll function
  const synchronizeDatabase = async () => {
    try {
      const syncData = await fetchUnifiedSync();

      // Ensure local active user role is kept in sync with database if needed,
      // but let the local state guide it when simulated login updates it.
      if (syncData.currentUser) {
        if (!user || syncData.currentUser.role !== user.role) {
          setUser({
            name: syncData.currentUser.name,
            email: syncData.currentUser.email,
            role: syncData.currentUser.role,
            organization: syncData.currentUser.organization
          });
        }
      } else {
        setUser(null);
      }

      setMetrics(syncData.dash.kpis);
      setChartData({
        dailySpendSeries: syncData.dash.dailySpendSeries,
        merchantDistribution: syncData.dash.merchantDistribution,
        riskTrend: syncData.dash.riskTrend
      });

      setAgents(syncData.agents);
      setPolicies(syncData.policies);
      setTransactions(syncData.transactions);
      setApprovals(syncData.approvals);
      setAuditLogs(syncData.auditLogs);
      setAlerts(syncData.notifications);
      setSettings(syncData.settings);
    } catch (err: any) {
      if (err && (err.message === 'Failed to fetch' || String(err).includes('Failed to fetch'))) {
        console.warn('Database telemetry sync pending (waiting for backend server)...');
      } else {
        console.error('Error synchronizing database telemetry:', err);
      }
    }
  };

  // Run initial fetch and configure 3s poll loop
  useEffect(() => {
    synchronizeDatabase();
    const interval = setInterval(() => {
      synchronizeDatabase();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Sync role-based login to backend
  const handleRoleChange = async (newRole: string) => {
    if (!user) return;
    try {
      const res = await simulateUserLogin(user.email, newRole);
      if (res.success) {
        setUser(prev => prev ? { ...prev, role: newRole } : null);
        synchronizeDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Simulator handler passed down
  const triggerSimulation = async (data: any) => {
    try {
      const tx = await simulateAgentPayment(data);
      // Force instant synchronization
      await synchronizeDatabase();
      return tx;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Resolve manual approvals
  const resolveReview = async (id: string, action: 'approve' | 'reject') => {
    try {
      await resolveApprovalRequest(id, action);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Agent Operations
  const handleRegisterAgent = async (name: string, riskProfile: 'low' | 'medium' | 'high') => {
    try {
      await createAgent(name, riskProfile);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRotateKey = async (id: string) => {
    try {
      const creds = await rotateAgentKey(id);
      await synchronizeDatabase();
      return creds;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleUpdateAgent = async (id: string, data: Partial<AIAgent>) => {
    try {
      await updateAgent(id, data);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    try {
      await deleteAgent(id);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  // Policy Operations
  const handleCreatePolicy = async (data: Partial<Policy>) => {
    try {
      await createPolicy(data);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePolicy = async (id: string, data: Partial<Policy>) => {
    try {
      await updatePolicy(id, data);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePolicy = async (id: string) => {
    try {
      await deletePolicy(id);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  // Settings operations
  const handleUpdateSettings = async (data: Partial<SystemSettings>) => {
    try {
      await updateSettings(data);
      await synchronizeDatabase();
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications as read
  const handleClearAlerts = async () => {
    try {
      await readAllNotifications();
      await synchronizeDatabase();
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  const unreadAlerts = alerts.filter(a => !a.read);

  // Tab router
  const renderTabContent = () => {
    if (!user) return null;
    if (!hasPermission(user.role, 'VIEW_TAB', currentTab)) {
      return (
        <div className="glass-card p-8 rounded-xl border border-red-500/20 bg-red-950/5 max-w-2xl mx-auto my-12 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8 text-red-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">RBAC Module Access Restrained</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Your active authorization profile (<span className="text-red-400 font-mono font-bold">{user.role}</span>) does not possess the compliance signatures required to mount this secure view.
            </p>
          </div>
          <div className="p-4 bg-[#09090b] rounded-lg border border-[#27272a] text-left space-y-2">
            <span className="text-[10px] font-mono text-zinc-500 uppercase block">Required Clearances for {currentTab.toUpperCase()}:</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(ROLE_PERMISSIONS).map(([roleName, tabs]) => {
                if (tabs.includes(currentTab)) {
                  return (
                    <span key={roleName} className="text-[9px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/15 font-bold">
                      {roleName.toUpperCase()}
                    </span>
                  );
                }
                return null;
              })}
            </div>
          </div>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer border border-[#27272a]"
          >
            RETURN TO DECOUPLED DASHBOARD
          </button>
        </div>
      );
    }

    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardView
            metrics={metrics}
            chartData={chartData}
            transactions={transactions}
            onSimulate={triggerSimulation}
            agents={agents}
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'ai-lab':
        return (
          <AiLabView
            agents={agents}
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'agents':
        return (
          <AgentsView
            agents={agents}
            onRegisterAgent={handleRegisterAgent}
            onRotateKey={handleRotateKey}
            onUpdateAgent={handleUpdateAgent}
            onDeleteAgent={handleDeleteAgent}
            userRole={user.role}
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'policies':
        return (
          <PoliciesView
            policies={policies}
            onCreatePolicy={handleCreatePolicy}
            onUpdatePolicy={handleUpdatePolicy}
            onDeletePolicy={handleDeletePolicy}
            userRole={user.role}
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'transactions':
        return (
          <TransactionsView 
            transactions={transactions} 
            agents={agents} 
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'approvals':
        return (
          <ApprovalCenterView
            approvals={approvals}
            onResolveApproval={resolveReview}
            userRole={user.role}
            emergencyKillSwitch={settings.emergencyKillSwitch}
          />
        );
      case 'merchant-trust':
        return <MerchantTrustView />;
      case 'live-monitor':
        return <LiveMonitorView emergencyKillSwitch={settings.emergencyKillSwitch} />;
      case 'analytics':
        return <AnalyticsView metrics={metrics} chartData={chartData} />;
      case 'audit':
        return <AuditView logs={auditLogs} />;
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            userRole={user.role}
          />
        );
      default:
        return <div>Section not found.</div>;
    }
  };

  if (!user) {
    return (
      <LoginView
        onLoginSuccess={(userData) => {
          setUser(userData);
          synchronizeDatabase();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen cyber-bg text-zinc-100 font-sans flex antialiased">
      {/* Sidebar navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        settings={settings}
        user={user}
        onRoleChange={handleRoleChange}
        onLogout={handleLogout}
      />

      {/* Main content viewport */}
      <main className="flex-1 ml-68 p-6 lg:p-8 space-y-6 overflow-x-hidden min-h-screen pb-16">
        {/* Universal Top Header */}
        <header className="flex items-center justify-between pb-4 border-b border-[#27272a]/60">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold bg-[#0c0c0e] border border-[#27272a] text-blue-400 px-2.5 py-1 rounded-md">
              {settings.organizationName.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center space-x-3 relative">
            {/* Real-time sync spinner */}
            <span className="text-[10px] text-zinc-500 font-mono flex items-center space-x-1.5 bg-[#0c0c0e] px-2 py-1 rounded border border-[#27272a]">
              <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-ping"></span>
              <span>SEC-SYNCING LIVE</span>
            </span>

            {/* Notifications Popover Toggle */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg bg-[#0c0c0e] border border-[#27272a] hover:border-zinc-700 transition-all cursor-pointer text-zinc-400 hover:text-white"
              title="Active Alarms"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadAlerts.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500" />
              )}
            </button>

            {/* Universal Secure Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-[#0c0c0e] border border-red-950/20 hover:border-red-500/30 hover:text-red-400 text-zinc-400 transition-all cursor-pointer"
              title="Secure Logout from Sentinel"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>

            {/* SIEM Notification popover */}
            {showNotifications && (
              <div className="absolute right-0 top-11 w-80 bg-[#0c0c0e] border border-[#27272a] rounded-xl shadow-2xl z-50 overflow-hidden font-sans">
                <div className="p-3 bg-[#18181b] border-b border-[#27272a] flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-display flex items-center space-x-1">
                    <Bell className="h-3.5 w-3.5 text-blue-400" />
                    <span>Active Firewall Alarms ({unreadAlerts.length})</span>
                  </span>
                  {unreadAlerts.length > 0 && (
                    <button
                      onClick={handleClearAlerts}
                      className="text-[9.5px] text-blue-400 hover:underline font-mono cursor-pointer"
                    >
                      Acknowledge All
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto divide-y divide-[#27272a]/40 scrollbar text-xs">
                  {unreadAlerts.length > 0 ? (
                    unreadAlerts.map(alert => (
                      <div key={alert.id} className="p-3 bg-[#18181b]/20 hover:bg-zinc-800/40 transition-all">
                        <div className="flex items-center space-x-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>
                          <span className="font-bold text-zinc-200">{alert.title}</span>
                        </div>
                        <p className="text-zinc-400 text-[10.5px] mt-0.5 leading-snug">{alert.message}</p>
                        <span className="text-[8.5px] font-mono text-zinc-500 block mt-1">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-zinc-500 font-mono text-[10px]">
                      No active security threats in current buffer.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Tab Panel View */}
        <div className="animate-fadeIn">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
