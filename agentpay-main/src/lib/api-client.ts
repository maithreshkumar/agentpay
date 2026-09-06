import {
  AIAgent,
  Policy,
  Transaction,
  ApprovalRequest,
  AuditLog,
  Notification,
  SystemSettings,
  DashboardMetrics,
  UnifiedSyncPayload
} from '../types';

const BASE_URL = '/api';

export async function fetchDashboard(): Promise<{
  kpis: DashboardMetrics;
  dailySpendSeries: any[];
  merchantDistribution: any[];
  riskTrend: any[];
}> {
  const res = await fetch(`${BASE_URL}/analytics/dashboard`);
  if (!res.ok) throw new Error('Failed to fetch dashboard analytics');
  return res.json();
}

export async function fetchAgents(): Promise<AIAgent[]> {
  const res = await fetch(`${BASE_URL}/agents`);
  if (!res.ok) throw new Error('Failed to fetch AI agents');
  return res.json();
}

export async function createAgent(name: string, riskProfile: 'low' | 'medium' | 'high'): Promise<AIAgent> {
  const res = await fetch(`${BASE_URL}/agents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, riskProfile })
  });
  if (!res.ok) throw new Error('Failed to register AI agent');
  return res.json();
}

export async function updateAgent(id: string, data: Partial<AIAgent>): Promise<AIAgent> {
  const res = await fetch(`${BASE_URL}/agents/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update AI agent');
  return res.json();
}

export async function deleteAgent(id: string): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/agents/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete AI agent');
  return true;
}

export async function rotateAgentKey(id: string): Promise<{ apiKey: string; secret: string }> {
  const res = await fetch(`${BASE_URL}/agents/${id}/rotate-key`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to rotate agent credentials');
  return res.json();
}

export async function fetchPolicies(): Promise<Policy[]> {
  const res = await fetch(`${BASE_URL}/policies`);
  if (!res.ok) throw new Error('Failed to fetch policies');
  return res.json();
}

export async function createPolicy(data: Partial<Policy>): Promise<Policy> {
  const res = await fetch(`${BASE_URL}/policies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create security policy');
  return res.json();
}

export async function updatePolicy(id: string, data: Partial<Policy>): Promise<Policy> {
  const res = await fetch(`${BASE_URL}/policies/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update security policy');
  return res.json();
}

export async function deletePolicy(id: string): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/policies/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete policy');
  return true;
}

export async function fetchTransactions(filters?: { search?: string; agentId?: string; status?: string }): Promise<Transaction[]> {
  const params = new URLSearchParams();
  if (filters?.search) params.append('search', filters.search);
  if (filters?.agentId) params.append('agentId', filters.agentId);
  if (filters?.status) params.append('status', filters.status);

  const res = await fetch(`${BASE_URL}/transactions?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch transaction grid');
  return res.json();
}

export async function fetchTransactionDetail(id: string): Promise<Transaction> {
  const res = await fetch(`${BASE_URL}/transactions/${id}`);
  if (!res.ok) throw new Error('Failed to fetch transaction details');
  return res.json();
}

export async function fetchApprovals(): Promise<ApprovalRequest[]> {
  const res = await fetch(`${BASE_URL}/approvals`);
  if (!res.ok) throw new Error('Failed to fetch approvals queue');
  return res.json();
}

export async function resolveApprovalRequest(id: string, status: 'approve' | 'reject'): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/approvals/${id}/${status}`, { method: 'POST' });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || 'Failed to resolve manual authorization');
  }
  return true;
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await fetch(`${BASE_URL}/audit-logs`);
  if (!res.ok) throw new Error('Failed to fetch audit records');
  return res.json();
}

export async function fetchNotifications(): Promise<Notification[]> {
  const res = await fetch(`${BASE_URL}/notifications`);
  if (!res.ok) throw new Error('Failed to fetch firewall notifications');
  return res.json();
}

export async function readAllNotifications(): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/notifications/read-all`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to clear notifications');
  return true;
}

export async function fetchSettings(): Promise<SystemSettings> {
  const res = await fetch(`${BASE_URL}/settings`);
  if (!res.ok) throw new Error('Failed to fetch organization settings');
  return res.json();
}

export async function updateSettings(data: Partial<SystemSettings>): Promise<SystemSettings> {
  const res = await fetch(`${BASE_URL}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update system settings');
  return res.json();
}

export async function simulateAgentPayment(data: {
  provider: 'chatgpt' | 'claude' | 'gemini' | 'langchain' | 'custom';
  amount: number;
  domain: string;
  purpose: string;
  country: string;
  agentId: string;
}): Promise<Transaction> {
  const res = await fetch(`${BASE_URL}/seed-simulated-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to execute simulation injection');
  const txResult = await res.json();
  return txResult;
}

export async function simulateUserLogin(email: string, role: string): Promise<any> {
  // Map role to standard DB usernames for simulation/quick testing
  const roleToUsername: Record<string, string> = {
    'Administrator': 'admin',
    'Finance Manager': 'finance',
    'Security Analyst': 'security',
    'Viewer': 'viewer'
  };
  const username = roleToUsername[role] || 'viewer';
  const password = username + '123';
  return loginUser(username, password);
}

export async function loginUser(username: string, password: string): Promise<any> {
  const res = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Authentication failed');
  }
  return res.json();
}

export async function logoutUser(): Promise<any> {
  const res = await fetch(`${BASE_URL}/logout`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Logout failed');
  return res.json();
}

export async function fetchUnifiedSync(): Promise<UnifiedSyncPayload> {
  const res = await fetch(`${BASE_URL}/sync`);
  if (!res.ok) throw new Error('Failed to synchronize firewall telemetry');
  return res.json();
}
