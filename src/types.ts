export interface AIAgent {
  id: string;
  name: string;
  status: 'active' | 'inactive';
  apiKey: string;
  secret: string;
  riskProfile: 'low' | 'medium' | 'high';
  lastSeen: string;
  createdAt: string;
  txCount: number;
  totalSpent: number;
}

export interface Policy {
  id: string;
  name: string;
  maxTransactionAmount: number;
  dailySpendLimit: number;
  monthlySpendLimit: number;
  allowlistedMerchants: string[]; // List of domains or names
  blocklistedMerchants: string[];
  countryRestrictions: string[];
  timeRestrictionStart: string; // "HH:MM" format
  timeRestrictionEnd: string;   // "HH:MM" format
  maxRequestsPerHour: number;
  approvalThreshold: number;   // Amount above which human approval is required
  currency: string;
  department: string;
  isActive: boolean;
}

export interface Merchant {
  id: string;
  name: string;
  domain: string;
  trustScore: number; // 0-100
  httpsEnabled: boolean;
  sslCertValid: boolean;
  domainAgeYears: number;
  threatIntelFlagged: boolean;
  threatIntelDetails: string;
  historicalPurchasesCount: number;
  historicalFraudCount: number;
  category: string;
}

export interface PolicyResult {
  ruleName: string;
  passed: boolean;
  details: string;
}

export interface Transaction {
  id: string;
  agentId: string;
  agentName: string;
  taskId: string;
  purpose: string;
  merchantDomain: string;
  merchantName: string;
  merchantCategory: string;
  amount: number;
  currency: string;
  timestamp: string;
  country: string;
  riskScore: number;
  merchantTrustScore: number;
  decision: 'approved' | 'rejected' | 'approval_required' | 'observe_only';
  status: 'pending_approval' | 'processing' | 'completed' | 'failed' | 'blocked';
  simulationMode: boolean; // true = Observe Mode, false = Enforcement Mode
  policyResults: PolicyResult[];
  riskExplanations: string[];
  merchantTrustExplanations: string[];
  failureReason?: string;
  isAiAnalyzed?: boolean;
}

export interface ApprovalRequest {
  id: string;
  transactionId: string;
  agentId: string;
  agentName: string;
  merchantName: string;
  amount: number;
  currency: string;
  riskScore: number;
  merchantTrustScore: number;
  purpose: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string; // e.g. "Identity Verified", "Risk Calculated", "Policy Triggered", etc.
  severity: 'info' | 'warning' | 'critical';
  details: string;
  agentId?: string;
  transactionId?: string;
}

export interface Notification {
  id: string;
  timestamp: string;
  type: 'large_transaction' | 'unknown_merchant' | 'policy_violation' | 'suspicious_behavior' | 'high_risk' | 'system';
  title: string;
  message: string;
  read: boolean;
  transactionId?: string;
}

export interface SystemSettings {
  simulationMode: boolean; // true = Observe Mode (Observe Only), false = Enforcement Mode
  organizationName: string;
  emergencyKillSwitch: boolean;
  webhookUrl?: string;
  notifyEmail?: string;
}

export interface DashboardMetrics {
  todaySpend: number;
  monthlySpend: number;
  blockedCount: number;
  pendingApprovalsCount: number;
  connectedAgentsCount: number;
  avgRiskScore: number;
  avgMerchantTrust: number;
}

export interface UnifiedSyncPayload {
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: string;
    organization: string;
  };
  dash: {
    kpis: DashboardMetrics;
    dailySpendSeries: any[];
    merchantDistribution: any[];
    riskTrend: any[];
  };
  agents: AIAgent[];
  policies: Policy[];
  transactions: Transaction[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLog[];
  notifications: Notification[];
  settings: SystemSettings;
}
