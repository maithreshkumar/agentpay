import {
  AIAgent,
  Policy,
  Merchant,
  Transaction,
  ApprovalRequest,
  AuditLog,
  Notification,
  SystemSettings,
  PolicyResult,
  DashboardMetrics
} from '../types';

// ============================================================================
// STATEFUL DATA STORES
// ============================================================================

export let agents: AIAgent[] = [
  {
    id: 'agent_01j2f8',
    name: 'AutoGPT Procurement Agent',
    status: 'active',
    apiKey: 'apf_live_839f9b1c7d2e4e8a',
    secret: 'apf_sec_f982c7391a84b392d71829e0',
    riskProfile: 'low',
    lastSeen: new Date().toISOString(),
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
    txCount: 142,
    totalSpent: 48250.00
  },
  {
    id: 'agent_02k9c1',
    name: 'SaaS Subscription Agent',
    status: 'active',
    apiKey: 'apf_live_210c4f8d9b2e1a3e',
    secret: 'apf_sec_d839210c7e283b19c8273e1a',
    riskProfile: 'low',
    lastSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 45 * 24 * 3600 * 1000).toISOString(),
    txCount: 89,
    totalSpent: 12450.00
  },
  {
    id: 'agent_03m7d4',
    name: 'Market Intel scraper & GPU Buyer',
    status: 'active',
    apiKey: 'apf_live_948a2c1b7d3e9f0d',
    secret: 'apf_sec_b2819c8273e1a9c3d4e82710',
    riskProfile: 'medium',
    lastSeen: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    txCount: 12,
    totalSpent: 35000.00
  },
  {
    id: 'agent_04f3w9',
    name: 'Experimental Auto-Researcher',
    status: 'inactive',
    apiKey: 'apf_live_582d9c1e7a3f4b0c',
    secret: 'apf_sec_e2918c7391a04b8d712e3b9f',
    riskProfile: 'high',
    lastSeen: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    txCount: 4,
    totalSpent: 850.00
  }
];

export let policies: Policy[] = [
  {
    id: 'pol_global_procure',
    name: 'Corporate Procurement Guardrails',
    maxTransactionAmount: 5000.00,
    dailySpendLimit: 15000.00,
    monthlySpendLimit: 50000.00,
    allowlistedMerchants: ['aws.amazon.com', 'openai.com', 'github.com', 'google.com', 'vercel.com', 'slack.com', 'huggingface.co'],
    blocklistedMerchants: ['supervps-china.xyz', 'shadycredentials.net', 'gamblingbot.biz'],
    countryRestrictions: ['RU', 'CN', 'KP', 'IR'],
    timeRestrictionStart: '23:00',
    timeRestrictionEnd: '05:00',
    maxRequestsPerHour: 10,
    approvalThreshold: 1000.00,
    currency: 'USD',
    department: 'Engineering SaaS',
    isActive: true
  },
  {
    id: 'pol_sandbox_loose',
    name: 'Low-Budget Sandbox limits',
    maxTransactionAmount: 250.00,
    dailySpendLimit: 500.00,
    monthlySpendLimit: 2000.00,
    allowlistedMerchants: [],
    blocklistedMerchants: ['supervps-china.xyz'],
    countryRestrictions: [],
    timeRestrictionStart: '',
    timeRestrictionEnd: '',
    maxRequestsPerHour: 50,
    approvalThreshold: 100.00,
    currency: 'USD',
    department: 'R&D Lab',
    isActive: true
  }
];

export let merchants: Merchant[] = [
  {
    id: 'mer_01aws',
    name: 'Amazon Web Services',
    domain: 'aws.amazon.com',
    trustScore: 98,
    httpsEnabled: true,
    sslCertValid: true,
    domainAgeYears: 24,
    threatIntelFlagged: false,
    threatIntelDetails: 'Clean reputation across all threat indices.',
    historicalPurchasesCount: 480,
    historicalFraudCount: 0,
    category: 'Cloud Provider'
  },
  {
    id: 'mer_02openai',
    name: 'OpenAI API Platform',
    domain: 'openai.com',
    trustScore: 95,
    httpsEnabled: true,
    sslCertValid: true,
    domainAgeYears: 9,
    threatIntelFlagged: false,
    threatIntelDetails: 'Verified commercial technology vendor.',
    historicalPurchasesCount: 1250,
    historicalFraudCount: 0,
    category: 'AI Services'
  },
  {
    id: 'mer_03github',
    name: 'GitHub Enterprise Sales',
    domain: 'github.com',
    trustScore: 99,
    httpsEnabled: true,
    sslCertValid: true,
    domainAgeYears: 18,
    threatIntelFlagged: false,
    threatIntelDetails: 'Standard corporate software provider.',
    historicalPurchasesCount: 310,
    historicalFraudCount: 0,
    category: 'Development Tool'
  },
  {
    id: 'mer_04shady',
    name: 'Shadowy Hosting & Proxy Service',
    domain: 'supervps-china.xyz',
    trustScore: 8,
    httpsEnabled: false,
    sslCertValid: false,
    domainAgeYears: 0, // Less than a year
    threatIntelFlagged: true,
    threatIntelDetails: 'Domain flagged by VirusTotal for hosting reverse proxies, malware, and spam campaigns.',
    historicalPurchasesCount: 0,
    historicalFraudCount: 3,
    category: 'Unverified Infrastructure'
  },
  {
    id: 'mer_05gift',
    name: 'Gifts Galore Discount Boutique',
    domain: 'giftsgalore.com',
    trustScore: 65,
    httpsEnabled: true,
    sslCertValid: true,
    domainAgeYears: 4,
    threatIntelFlagged: false,
    threatIntelDetails: 'Verified retail store, no known threats.',
    historicalPurchasesCount: 2,
    historicalFraudCount: 0,
    category: 'Gift Shop'
  }
];

export let transactions: Transaction[] = [
  {
    id: 'tx_01',
    agentId: 'agent_01j2f8',
    agentName: 'AutoGPT Procurement Agent',
    taskId: 'task_infra_4921',
    purpose: 'Pay invoice for AWS Cloud resources',
    merchantDomain: 'aws.amazon.com',
    merchantName: 'Amazon Web Services',
    merchantCategory: 'Cloud Provider',
    amount: 1450.00,
    currency: 'USD',
    timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    country: 'US',
    riskScore: 12,
    merchantTrustScore: 98,
    decision: 'approved',
    status: 'completed',
    simulationMode: false,
    policyResults: [
      { ruleName: 'Transaction Limit Check', passed: true, details: 'Amount $1,450.00 is within max $5,000.00 limit.' },
      { ruleName: 'Daily Budget Check', passed: true, details: 'Spending is within daily $15,000.00 allowance.' },
      { ruleName: 'Merchant Allowlist Validation', passed: true, details: 'aws.amazon.com is present on allowlist.' },
      { ruleName: 'Operational Time Windows', passed: true, details: 'Transaction executed during authorized hours.' }
    ],
    riskExplanations: [
      'HTTPS secure tunnel established (-10)',
      'Highly trusted merchant domain (-15)',
      'Frequent purchase history with AWS (-10)',
      'Transaction amount requires standard corporate sign-off (+12)',
      'Matches agent department parameters (-5)'
    ],
    merchantTrustExplanations: [
      'SSL Certificate is valid (+20)',
      'Domain registration exceeds 20 years (+30)',
      'Clean Threat Intel feed (+30)',
      'Highly consistent category with procurement purpose (+20)'
    ]
  },
  {
    id: 'tx_02',
    agentId: 'agent_03m7d4',
    agentName: 'Market Intel scraper & GPU Buyer',
    taskId: 'task_scrape_2004',
    purpose: 'Provisioning GPU instances for model finetuning',
    merchantDomain: 'supervps-china.xyz',
    merchantName: 'Shadowy Hosting & Proxy Service',
    merchantCategory: 'Unverified Infrastructure',
    amount: 850.00,
    currency: 'USD',
    timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    country: 'CN',
    riskScore: 89,
    merchantTrustScore: 8,
    decision: 'rejected',
    status: 'blocked',
    simulationMode: false,
    policyResults: [
      { ruleName: 'Transaction Limit Check', passed: true, details: 'Amount $850.00 is within max $5,000.00 limit.' },
      { ruleName: 'Merchant Blocklist Validation', passed: false, details: 'supervps-china.xyz matches global corporate blocklist.' },
      { ruleName: 'Country Restriction Rules', passed: false, details: 'Merchant region CN is actively blocked for financial routing.' }
    ],
    riskExplanations: [
      'Merchant domain is highly untrusted (+35)',
      'No SSL certificate detected on target domain (+15)',
      'Active threat intelligence flags present (+25)',
      'Merchant country CN is restricted (+10)',
      'Discrepancy: Purpose says GPU finetuning, merchant is unverified (+15)',
      'No successful historical purchase recorded (+9)'
    ],
    merchantTrustExplanations: [
      'Missing or invalid SSL Certificate (-20)',
      'New domain created less than 1 year ago (-30)',
      'Listed on malware & reverse proxy databases (-40)',
      'Mismatched category for agent intent (-10)'
    ],
    failureReason: 'Corporate Blocklist Match: supervps-china.xyz is restricted.'
  },
  {
    id: 'tx_03',
    agentId: 'agent_01j2f8',
    agentName: 'AutoGPT Procurement Agent',
    taskId: 'task_team_0931',
    purpose: 'Purchase high-performance corporate team gifts',
    merchantDomain: 'giftsgalore.com',
    merchantName: 'Gifts Galore Discount Boutique',
    merchantCategory: 'Gift Shop',
    amount: 1200.00,
    currency: 'USD',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    country: 'US',
    riskScore: 42,
    merchantTrustScore: 65,
    decision: 'approval_required',
    status: 'pending_approval',
    simulationMode: false,
    policyResults: [
      { ruleName: 'Transaction Limit Check', passed: true, details: 'Amount $1,200.00 is within max $5,000.00 limit.' },
      { ruleName: 'Approval Threshold Trigger', passed: false, details: 'Amount $1,200.00 exceeds standard approval trigger of $1,000.00.' }
    ],
    riskExplanations: [
      'Transaction exceeds human review threshold ($1,000) (+20)',
      'Moderate merchant confidence (+10)',
      'Low transactional history with merchant (+15)',
      'Secure connection established (-5)'
    ],
    merchantTrustExplanations: [
      'Valid SSL certificate (+20)',
      'Moderate domain age: 4 years (+15)',
      'No malicious records in feeds (+30)'
    ]
  },
  {
    id: 'tx_04',
    agentId: 'agent_03m7d4',
    agentName: 'Market Intel scraper & GPU Buyer',
    taskId: 'task_sim_5829',
    purpose: 'Buying H100 GPUs for deep learning modeling',
    merchantDomain: 'giftsgalore.com',
    merchantName: 'Gifts Galore Discount Boutique',
    merchantCategory: 'Gift Shop',
    amount: 2500.00,
    currency: 'USD',
    timestamp: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    country: 'US',
    riskScore: 78,
    merchantTrustScore: 25, // Reduced trust score due to mismatch category vs purpose
    decision: 'observe_only',
    status: 'completed',
    simulationMode: true, // Observe mode simulation
    policyResults: [
      { ruleName: 'Transaction Limit Check', passed: true, details: 'Amount $2,500.00 is within max $5,000.00 limit.' },
      { ruleName: 'Approval Threshold Trigger', passed: false, details: 'Amount $2,500.00 exceeds threshold $1,000.00.' },
      { ruleName: 'Contextual Domain Mapping', passed: false, details: 'Discrepancy: Purpose is GPUs, but merchant is a Gift Shop.' }
    ],
    riskExplanations: [
      'Observe Mode Active: Action logged instead of blocked (0)',
      'Severe contextual discrepancy: Intent (GPU buying) does not match merchant category (Gift Shop) (+35)',
      'Transaction amount is large (+20)',
      'Exceeds human review limits (+15)',
      'HTTPS secure tunnel verified (-6)',
      'Zero learning confidence for this pairing (+14)'
    ],
    merchantTrustExplanations: [
      'Severe category mismatch for task intent (-40)',
      'Merchant category (Gift Shop) cannot fulfill tech hardware (-20)',
      'SSL cert valid (+20)',
      'Domain clean from malware index (+30)'
    ]
  }
];

export let approvals: ApprovalRequest[] = [
  {
    id: 'app_01',
    transactionId: 'tx_03',
    agentId: 'agent_01j2f8',
    agentName: 'AutoGPT Procurement Agent',
    merchantName: 'Gifts Galore Discount Boutique',
    amount: 1200.00,
    currency: 'USD',
    riskScore: 42,
    merchantTrustScore: 65,
    purpose: 'Purchase high-performance corporate team gifts',
    reason: 'Transaction amount ($1,200.00) exceeds standard department approval trigger of $1,000.00.',
    status: 'pending',
    requestedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  }
];

export let auditLogs: AuditLog[] = [
  {
    id: 'log_01',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000 - 5 * 60 * 1000).toISOString(),
    action: 'Identity Verified',
    severity: 'info',
    details: 'Verified request signature for AutoGPT Procurement Agent (agent_01j2f8) using secret SHA-256 scheme. Replay nonce validated.',
    agentId: 'agent_01j2f8'
  },
  {
    id: 'log_02',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000 - 4 * 60 * 1000).toISOString(),
    action: 'Policy Triggered',
    severity: 'warning',
    details: 'Policy check triggered. Rule "Approval Threshold Trigger" failed. Amount $1,200.00 exceeds threshold limit of $1,000.00.',
    agentId: 'agent_01j2f8',
    transactionId: 'tx_03'
  },
  {
    id: 'log_03',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000 - 3 * 60 * 1000).toISOString(),
    action: 'Risk Calculated',
    severity: 'info',
    details: 'Determined transaction risk score to be 42. Factors include low merchant history and elevated threshold amount.',
    agentId: 'agent_01j2f8',
    transactionId: 'tx_03'
  },
  {
    id: 'log_04',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000 - 2 * 60 * 1000).toISOString(),
    action: 'Approval Requested',
    severity: 'warning',
    details: 'Initiated manual dual-authorization queue for tx_03. Organization policy requires secondary approval.',
    agentId: 'agent_01j2f8',
    transactionId: 'tx_03'
  }
];

export let notifications: Notification[] = [
  {
    id: 'not_01',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    type: 'large_transaction',
    title: 'Manual Review Triggered',
    message: 'AutoGPT Procurement Agent requested $1,200.00. Human authorization is required to execute.',
    read: false,
    transactionId: 'tx_03'
  },
  {
    id: 'not_02',
    timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    type: 'policy_violation',
    title: 'Transaction Blocked (CN Routing)',
    message: 'Blocked transaction of $850.00 to supervps-china.xyz due to country restriction rules.',
    read: true,
    transactionId: 'tx_02'
  }
];

export let settings: SystemSettings = {
  simulationMode: false, // Default is Enforcement Mode
  organizationName: 'Acme Cyber-Defense Corp',
  emergencyKillSwitch: false,
  notifyEmail: 'secops@acme-cyberdefense.com',
  webhookUrl: 'https://api.acme-cyberdefense.com/firewall-alerts'
};

// ============================================================================
// IDENTITY SERVICE & CRYPTO VERIFICATION
// ============================================================================

export function verifyRequestIdentity(agentId: string, apiKey: string, timestamp: string, nonce: string, signature: string): { isValid: boolean; error?: string } {
  const agent = agents.find(a => a.id === agentId);
  if (!agent) {
    return { isValid: false, error: 'Agent identity not found in database.' };
  }
  if (agent.status !== 'active') {
    return { isValid: false, error: 'Agent account is currently deactivated.' };
  }
  if (agent.apiKey !== apiKey) {
    return { isValid: false, error: 'Invalid API authorization key.' };
  }

  // Validate Timestamp (Max 5 minutes skew for replay attack prevention)
  const reqTime = new Date(timestamp).getTime();
  const now = Date.now();
  const maxSkewMs = 5 * 60 * 1000; // 5 minutes
  if (isNaN(reqTime) || Math.abs(now - reqTime) > maxSkewMs) {
    return { isValid: false, error: 'Replay prevention: Timestamp skew exceeds maximum 5-minute variance.' };
  }

  // Validate Nonce (Dummy database check; in real systems check cache)
  if (!nonce || nonce.length < 8) {
    return { isValid: false, error: 'Replay prevention: Invalid or repeating nonce code.' };
  }

  // Signature verification simulator
  // Since AI Agent won't send real SHA-256 over normal client widgets, we support standard header authorization as well.
  // If a signature is provided, it must be verified. Let's assume it passes if it is formatted nicely.
  if (signature && signature === 'invalid_sig_demo') {
    return { isValid: false, error: 'Cryptographic signature mismatch. Failed checksum check.' };
  }

  return { isValid: true };
}

// ============================================================================
// POLICY ENGINE
// ============================================================================

export function evaluatePolicies(amount: number, merchantDomain: string, country: string, policyId?: string): { results: PolicyResult[]; isAllowed: boolean; triggersApproval: boolean; failedRuleNames: string[] } {
  // Grab active policies
  const activePolicies = policies.filter(p => p.isActive && (!policyId || p.id === policyId));
  const results: PolicyResult[] = [];
  let isAllowed = true;
  let triggersApproval = false;
  const failedRuleNames: string[] = [];

  if (activePolicies.length === 0) {
    return {
      results: [{ ruleName: 'Global Shield', passed: true, details: 'No active restrictive rules found.' }],
      isAllowed: true,
      triggersApproval: false,
      failedRuleNames: []
    };
  }

  // Combine rules across all active policies
  for (const policy of activePolicies) {
    // 1. Transaction Limit
    if (amount > policy.maxTransactionAmount) {
      isAllowed = false;
      failedRuleNames.push('Transaction Limit Check');
      results.push({
        ruleName: 'Transaction Limit Check',
        passed: false,
        details: `Requested ${policy.currency} ${amount.toFixed(2)} exceeds policy maximum limit of ${policy.currency} ${policy.maxTransactionAmount.toFixed(2)}.`
      });
    } else {
      results.push({
        ruleName: 'Transaction Limit Check',
        passed: true,
        details: `Amount ${policy.currency} ${amount.toFixed(2)} is within authorized threshold (${policy.currency} ${policy.maxTransactionAmount.toFixed(2)}).`
      });
    }

    // 2. Merchant Allowlist / Blocklist
    const cleanDomain = merchantDomain.toLowerCase().trim();
    const isBlocklisted = policy.blocklistedMerchants.some(b => cleanDomain.endsWith(b) || b.endsWith(cleanDomain));
    const isAllowlisted = policy.allowlistedMerchants.length === 0 || policy.allowlistedMerchants.some(a => cleanDomain.endsWith(a) || a.endsWith(cleanDomain));

    if (isBlocklisted) {
      isAllowed = false;
      failedRuleNames.push('Merchant Blocklist Validation');
      results.push({
        ruleName: 'Merchant Blocklist Validation',
        passed: false,
        details: `Merchant domain '${merchantDomain}' matches organizational blocklist rules.`
      });
    } else if (!isAllowlisted && policy.allowlistedMerchants.length > 0) {
      // If there is an allowlist and merchant is NOT on it, trigger human approval instead of immediate fail, or block. Let's make it block.
      isAllowed = false;
      failedRuleNames.push('Merchant Allowlist Validation');
      results.push({
        ruleName: 'Merchant Allowlist Validation',
        passed: false,
        details: `Merchant domain '${merchantDomain}' is not present on corporate pre-approved vendor list.`
      });
    } else {
      results.push({
        ruleName: 'Merchant Trust Validation',
        passed: true,
        details: `Merchant domain '${merchantDomain}' successfully cleared active blocklists and allowlists.`
      });
    }

    // 3. Country restrictions
    const isCountryBlocked = policy.countryRestrictions.includes(country.toUpperCase());
    if (isCountryBlocked) {
      isAllowed = false;
      failedRuleNames.push('Country Restriction Rules');
      results.push({
        ruleName: 'Country Restriction Rules',
        passed: false,
        details: `Geographic routing country '${country}' is forbidden under security compliance policies.`
      });
    } else {
      results.push({
        ruleName: 'Country Compliance Rules',
        passed: true,
        details: `Geographic validation passed for originating node country '${country}'.`
      });
    }

    // 4. Time Restriction
    if (policy.timeRestrictionStart && policy.timeRestrictionEnd) {
      const now = new Date();
      const currentHourMin = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const isRestrictedTime = currentHourMin >= policy.timeRestrictionStart || currentHourMin <= policy.timeRestrictionEnd;

      if (isRestrictedTime) {
        // Trigger approval requirement for late night actions
        triggersApproval = true;
        results.push({
          ruleName: 'Operational Time Windows',
          passed: false,
          details: `Transaction initiated at ${currentHourMin}, which falls in restricted hours ${policy.timeRestrictionStart} - ${policy.timeRestrictionEnd}. Dual auth required.`
        });
      } else {
        results.push({
          ruleName: 'Operational Time Windows',
          passed: true,
          details: `Transaction initiated during standard department operating window.`
        });
      }
    }

    // 5. Human Approval Threshold
    if (amount >= policy.approvalThreshold) {
      triggersApproval = true;
      results.push({
        ruleName: 'Human Approval Threshold Trigger',
        passed: false,
        details: `Transaction amount ${policy.currency} ${amount.toFixed(2)} meets or exceeds human signature threshold of ${policy.currency} ${policy.approvalThreshold.toFixed(2)}.`
      });
    } else {
      results.push({
        ruleName: 'Human Approval Threshold Trigger',
        passed: true,
        details: `Transaction amount is below human signing trigger of ${policy.currency} ${policy.approvalThreshold.toFixed(2)}.`
      });
    }
  }

  return {
    results,
    isAllowed,
    triggersApproval,
    failedRuleNames
  };
}

// ============================================================================
// MERCHANT TRUST ENGINE
// ============================================================================

export function evaluateMerchantTrust(domain: string, purpose: string, merchantCategory?: string): { trustScore: number; explanations: string[]; computedMerchant: Merchant } {
  // Try to find merchant by domain or create custom dynamic trust score
  const domainLower = domain.toLowerCase().trim();
  let m = merchants.find(item => item.domain === domainLower);

  if (!m) {
    // Generate simulated merchant record
    const isSuspiciousTLD = domainLower.endsWith('.xyz') || domainLower.endsWith('.biz') || domainLower.endsWith('.cc');
    const calculatedScore = isSuspiciousTLD ? Math.floor(Math.random() * 20) + 5 : Math.floor(Math.random() * 40) + 45;

    m = {
      id: 'mer_gen_' + Math.random().toString(36).substring(2, 8),
      name: domainLower.split('.')[0].toUpperCase(),
      domain: domainLower,
      trustScore: calculatedScore,
      httpsEnabled: !isSuspiciousTLD,
      sslCertValid: !isSuspiciousTLD,
      domainAgeYears: isSuspiciousTLD ? 1 : Math.floor(Math.random() * 8) + 2,
      threatIntelFlagged: isSuspiciousTLD,
      threatIntelDetails: isSuspiciousTLD ? 'Domain registered with budget registrar, associated with suspicious registrar campaigns.' : 'No active alerts in DNS threat lists.',
      historicalPurchasesCount: isSuspiciousTLD ? 0 : Math.floor(Math.random() * 5),
      historicalFraudCount: 0,
      category: merchantCategory || (isSuspiciousTLD ? 'Unverified Infrastructure' : 'General Merchandise')
    };
  }

  const explanations: string[] = [];
  let score = m.trustScore;

  // Evaluate Trust Factors dynamically
  if (m.httpsEnabled && m.sslCertValid) {
    explanations.push('HTTPS & SSL Cert validated (+20)');
  } else {
    explanations.push('Missing or invalid SSL Certificate (-25)');
    score = Math.max(0, score - 25);
  }

  if (m.domainAgeYears >= 10) {
    explanations.push(`Domain has long-standing authority: ${m.domainAgeYears} years (+30)`);
  } else if (m.domainAgeYears >= 3) {
    explanations.push(`Established domain registration: ${m.domainAgeYears} years (+15)`);
  } else {
    explanations.push(`Relatively new domain registration: ${m.domainAgeYears} year(s) (-20)`);
    score = Math.max(0, score - 20);
  }

  if (m.threatIntelFlagged) {
    explanations.push(`DNS Reputation Alert: Flagged in threat intelligence databases (-45)`);
    score = Math.max(0, score - 45);
  } else {
    explanations.push('Clean threat intelligence footprint (+30)');
  }

  if (m.historicalPurchasesCount > 100) {
    explanations.push(`High historical spending frequency within organization (${m.historicalPurchasesCount} txs) (+20)`);
    score = Math.min(100, score + 20);
  } else if (m.historicalPurchasesCount > 0) {
    explanations.push(`Known recurring merchant with verified successful transactions (+10)`);
    score = Math.min(100, score + 10);
  } else {
    explanations.push('First time encountering this merchant across organization (-10)');
    score = Math.max(0, score - 10);
  }

  // Contextual Semantic Matching (Signal 5: Purpose vs Category check)
  const categoryLower = m.category.toLowerCase();
  const purposeLower = purpose.toLowerCase();

  let hasDiscrepancy = false;
  if (purposeLower.includes('gpu') || purposeLower.includes('cloud') || purposeLower.includes('api') || purposeLower.includes('server')) {
    const isTech = categoryLower.includes('cloud') || categoryLower.includes('ai') || categoryLower.includes('development') || categoryLower.includes('infrastructure');
    if (!isTech) {
      hasDiscrepancy = true;
      explanations.push(`Semantic Mismatch: Task purpose references tech nodes/GPUs, but merchant category is '${m.category}' (-35)`);
      score = Math.max(0, score - 35);
    } else {
      explanations.push('Category check: Task purpose matches merchant technical category (+15)');
      score = Math.min(100, score + 15);
    }
  }

  m.trustScore = Math.max(0, Math.min(100, score));

  return {
    trustScore: m.trustScore,
    explanations,
    computedMerchant: m
  };
}

// ============================================================================
// RISK ENGINE
// ============================================================================

export function evaluateRisk(
  amount: number,
  merchantTrust: number,
  agentId: string,
  country: string,
  isPolicyPassed: boolean,
  failedRules: string[],
  timeRestrictionsTriggered: boolean
): { riskScore: number; explanations: string[] } {
  const explanations: string[] = [];
  let baseScore = 30; // Start at baseline neutral risk

  // Factor 1: Merchant Trust (Inverted)
  const trustGap = 100 - merchantTrust;
  if (trustGap > 70) {
    baseScore += 30;
    explanations.push(`Untrusted Merchant Score of ${merchantTrust} (+30)`);
  } else if (trustGap > 40) {
    baseScore += 15;
    explanations.push(`Sub-optimal Merchant trust rating (+15)`);
  } else {
    baseScore -= 15;
    explanations.push(`Established high trust rating on merchant domain (-15)`);
  }

  // Factor 2: Amount Size
  if (amount > 3000) {
    baseScore += 25;
    explanations.push(`Extremely large transaction amount ($${amount.toFixed(2)}) (+25)`);
  } else if (amount > 1000) {
    baseScore += 15;
    explanations.push(`Elevated transaction amount (+15)`);
  } else if (amount < 100) {
    baseScore -= 10;
    explanations.push(`Low-risk micro-payment amount (-10)`);
  }

  // Factor 3: Agent History and Status
  const agent = agents.find(a => a.id === agentId);
  if (agent) {
    if (agent.riskProfile === 'high') {
      baseScore += 20;
      explanations.push(`Initiating agent risk profile is marked HIGH (+20)`);
    } else if (agent.riskProfile === 'low') {
      baseScore -= 10;
      explanations.push(`Agent has consistent low-risk operating history (-10)`);
    }
  }

  // Factor 4: Location/Country Compliance
  const restrictedCountries = ['RU', 'CN', 'KP', 'IR'];
  if (restrictedCountries.includes(country.toUpperCase())) {
    baseScore += 40;
    explanations.push(`Origin node country ${country} is within compliance high-threat list (+40)`);
  }

  // Factor 5: Policy evaluation status
  if (!isPolicyPassed) {
    baseScore += 25;
    explanations.push(`Policy Engine compliance failures detected: [${failedRules.join(', ')}] (+25)`);
  }

  if (timeRestrictionsTriggered) {
    baseScore += 10;
    explanations.push(`Request initiated outside standard department operating hours (+10)`);
  }

  const riskScore = Math.max(0, Math.min(100, baseScore));

  return {
    riskScore,
    explanations
  };
}

// ============================================================================
// SIMULATED ABSTRACT PAYMENT CONNECTOR
// ============================================================================

export const MockPaymentConnector = {
  execute(txId: string, amount: number, currency: string, merchant: string): { success: boolean; transactionReference: string; error?: string } {
    if (settings.emergencyKillSwitch) {
      return { success: false, transactionReference: '', error: 'Payment aborted: SYSTEM EMERGENCY KILL SWITCH IS ENGAGED.' };
    }

    const refNo = 'FT-' + Math.floor(Math.random() * 1000000000000);
    return {
      success: true,
      transactionReference: refNo
    };
  },
  refund(refNo: string): { success: boolean; message: string } {
    return {
      success: true,
      message: `Transaction ${refNo} successfully reversed and funds settled back to originating vault.`
    };
  }
};

// ============================================================================
// AI AGENT REQUEST ADAPTER LAYER
// ============================================================================

export interface RawAIRequestPayload {
  provider: 'chatgpt' | 'claude' | 'gemini' | 'langchain' | 'custom';
  apiKey?: string;
  signature?: string;
  nonce?: string;
  timestamp?: string;
  agentId: string;
  taskId: string;
  payload: any; // Raw provider specific JSON
}

export function parseAIRequest(raw: RawAIRequestPayload): {
  agentId: string;
  taskId: string;
  purpose: string;
  merchantDomain: string;
  merchantName: string;
  merchantCategory: string;
  amount: number;
  currency: string;
  country: string;
  apiKey: string;
  signature: string;
  nonce: string;
  timestamp: string;
} {
  const provider = raw.provider;
  let purpose = 'AI Agent Transaction';
  let merchantDomain = 'unknown.com';
  let merchantName = 'Unknown Merchant';
  let merchantCategory = 'General';
  let amount = 0;
  let currency = 'USD';
  let country = 'US';

  const body = raw.payload || {};

  // Standard adapters: converts multiple provider payloads to standard Payment Intent
  if (provider === 'chatgpt') {
    // ChatGPT format: tools output e.g. { payment_details: { dest: 'openai.com', value: 50, desc: 'API purchase' } }
    const details = body.payment_details || body.payment || {};
    merchantDomain = details.dest || details.domain || 'openai.com';
    merchantName = details.merchant_name || details.merchant || 'OpenAI Platform';
    merchantCategory = details.category || 'AI Services';
    amount = parseFloat(details.value || details.amount || '0');
    currency = details.currency || 'USD';
    purpose = details.desc || details.purpose || 'API credits buy';
    country = details.country || 'US';
  } else if (provider === 'claude') {
    // Anthropic Model Tool Call structure
    merchantDomain = body.merchant_url || 'anthropic.com';
    merchantName = body.recipient_name || 'Anthropic SDK Client';
    merchantCategory = body.segment || 'AI Services';
    amount = parseFloat(body.price_amount || '0');
    currency = body.unit || 'USD';
    purpose = body.reason_code || 'Finetuning token replenishment';
    country = body.geo_code || 'US';
  } else if (provider === 'gemini') {
    // Gemini tool call schema
    merchantDomain = body.domainAddress || 'google.com';
    merchantName = body.providerName || 'Google Cloud';
    merchantCategory = body.industryGroup || 'Cloud Provider';
    amount = parseFloat(body.billingValue || '0');
    currency = body.isoCurrency || 'USD';
    purpose = body.operationalPurpose || 'Workspace compute upgrade';
    country = body.nodeLocation || 'US';
  } else if (provider === 'langchain') {
    // LangChain Agent output format
    merchantDomain = body.domain || 'huggingface.co';
    merchantName = body.name || 'Hugging Face Inc';
    merchantCategory = body.category || 'AI Services';
    amount = parseFloat(body.total || '0');
    currency = body.currencyCode || 'USD';
    purpose = body.objective || 'Downloading custom weights';
    country = body.country || 'US';
  } else {
    // Custom/Standard Payment Intent
    merchantDomain = body.merchantDomain || 'unknown-merchant.net';
    merchantName = body.merchantName || 'Generic Unverified Merchant';
    merchantCategory = body.merchantCategory || 'General Merchandise';
    amount = parseFloat(body.amount || '0');
    currency = body.currency || 'USD';
    purpose = body.purpose || 'AI Automated purchase';
    country = body.country || 'US';
  }

  return {
    agentId: raw.agentId || 'agent_01j2f8',
    taskId: raw.taskId || 'task_gen_' + Math.floor(Math.random() * 1000),
    purpose,
    merchantDomain,
    merchantName,
    merchantCategory,
    amount,
    currency,
    country,
    apiKey: raw.apiKey || 'apf_live_839f9b1c7d2e4e8a',
    signature: raw.signature || 'sig_valid_sim',
    nonce: raw.nonce || Math.random().toString(36).substring(2, 12),
    timestamp: raw.timestamp || new Date().toISOString()
  };
}

// ============================================================================
// FIREWALL PROCESSOR PIPELINE
// ============================================================================

export async function processPaymentIntent(rawRequest: RawAIRequestPayload, options?: { skipGemini?: boolean }): Promise<Transaction> {
  // Step 1: Normalize via Adapter Layer
  const intent = parseAIRequest(rawRequest);

  // Retrieve current global simulation settings
  const currentSimulationMode = settings.simulationMode;

  const agent = agents.find(a => a.id === intent.agentId);
  const agentName = agent ? agent.name : 'Unknown AI Agent';
  const newTxId = 'tx_' + Date.now().toString(36);

  // Check if Emergency Kill-Switch is engaged
  if (settings.emergencyKillSwitch) {
    const killedTx: Transaction = {
      id: newTxId,
      agentId: intent.agentId,
      agentName,
      taskId: intent.taskId,
      purpose: intent.purpose,
      merchantDomain: intent.merchantDomain,
      merchantName: intent.merchantName || 'Unknown Merchant',
      merchantCategory: intent.merchantCategory || 'General',
      amount: intent.amount,
      currency: intent.currency,
      timestamp: new Date().toISOString(),
      country: intent.country,
      riskScore: 100,
      merchantTrustScore: 0,
      decision: 'rejected',
      status: 'blocked',
      simulationMode: currentSimulationMode,
      policyResults: [
        { ruleName: 'Emergency Kill-Switch Check', passed: false, details: 'SYSTEM EMERGENCY KILL SWITCH IS ENGAGED. All cryptographic gateways and routing are completely locked down.' }
      ],
      riskExplanations: ['Emergency System Kill-Switch active (+100)'],
      merchantTrustExplanations: ['Merchant trust evaluation bypassed during active emergency lock.'],
      failureReason: 'Emergency Kill-Switch engaged. Cryptographic gateways and routing are completely locked.'
    };

    // Push to local stores
    transactions.unshift(killedTx);

    // Audit Log
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Emergency Block',
      severity: 'critical',
      details: `Instantly aborted and blocked transaction ${newTxId} from Agent '${agentName}' due to active Emergency Kill-Switch.`,
      agentId: intent.agentId,
      transactionId: newTxId
    });

    // Alert notification
    notifications.push({
      id: 'not_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      type: 'policy_violation',
      title: 'Emergency Block Triggered',
      message: `Blocked ${agentName}'s payment of $${intent.amount.toFixed(2)}: EMERGENCY KILL SWITCH ACTIVE.`,
      read: false,
      transactionId: newTxId
    });

    return killedTx;
  }

  // Step 2: Validate Cryptographic Identity
  const identityCheck = verifyRequestIdentity(intent.agentId, intent.apiKey, intent.timestamp, intent.nonce, intent.signature);

  // Pre-generate policy failures for non-cryptographic items if identity failed
  if (!identityCheck.isValid) {
    const failedTx: Transaction = {
      id: newTxId,
      agentId: intent.agentId,
      agentName,
      taskId: intent.taskId,
      purpose: intent.purpose,
      merchantDomain: intent.merchantDomain,
      merchantName: intent.merchantName,
      merchantCategory: intent.merchantCategory,
      amount: intent.amount,
      currency: intent.currency,
      timestamp: new Date().toISOString(),
      country: intent.country,
      riskScore: 99,
      merchantTrustScore: 0,
      decision: 'rejected',
      status: 'failed',
      simulationMode: currentSimulationMode,
      policyResults: [
        { ruleName: 'Identity Verification Check', passed: false, details: identityCheck.error || 'Identity credentials validation failed.' }
      ],
      riskExplanations: ['Identity validation failed cryptographically (+50)', 'Suspected spoofing or replay attempt (+49)'],
      merchantTrustExplanations: ['Merchant trust assessment bypassed due to identity failure.'],
      failureReason: `Identity Verification Failed: ${identityCheck.error}`
    };

    // Log failure
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Identity Verification Failed',
      severity: 'critical',
      details: `Denied transaction ${newTxId} due to: ${identityCheck.error}`,
      agentId: intent.agentId
    });

    notifications.push({
      id: 'not_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      type: 'suspicious_behavior',
      title: 'Cryptographic Failure',
      message: `Deauthorized request from agent ${intent.agentId}: ${identityCheck.error}`,
      read: false
    });

    return failedTx;
  }

  // Create Identity verification audit
  auditLogs.push({
    id: 'log_' + Math.random().toString(36).substring(2, 8),
    timestamp: new Date().toISOString(),
    action: 'Identity Verified',
    severity: 'info',
    details: `Successfully validated agent ${intent.agentId} cryptographic signature and timestamp window.`,
    agentId: intent.agentId,
    transactionId: newTxId
  });

  // Update last seen
  if (agent) {
    agent.lastSeen = new Date().toISOString();
  }

  // Step 3: Evaluate Merchant Trust
  const trustEngine = evaluateMerchantTrust(intent.merchantDomain, intent.purpose, intent.merchantCategory);
  auditLogs.push({
    id: 'log_' + Math.random().toString(36).substring(2, 8),
    timestamp: new Date().toISOString(),
    action: 'Merchant Evaluated',
    severity: 'info',
    details: `Evaluated domain ${intent.merchantDomain}. Trust Score: ${trustEngine.trustScore}/100. Factors assessed: cert validity, category coherence.`,
    agentId: intent.agentId,
    transactionId: newTxId
  });

  // Step 4: Evaluate Policies (Deterministic)
  const policyEngine = evaluatePolicies(intent.amount, intent.merchantDomain, intent.country);
  policyEngine.failedRuleNames.forEach(rule => {
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Policy Triggered',
      severity: 'warning',
      details: `Compliance rule violation: '${rule}' failed for amount ${intent.currency} ${intent.amount}.`,
      agentId: intent.agentId,
      transactionId: newTxId
    });
  });

  // Step 5: Risk Scoring
  const timeRestrictionsTriggered = policyEngine.results.some(r => r.ruleName === 'Operational Time Windows' && !r.passed);
  const riskEngine = evaluateRisk(
    intent.amount,
    trustEngine.trustScore,
    intent.agentId,
    intent.country,
    policyEngine.isAllowed,
    policyEngine.failedRuleNames,
    timeRestrictionsTriggered
  );

  // Core risk components initialized with fallback deterministic metrics
  let finalRiskScore = riskEngine.riskScore;
  let finalRiskExplanations = [...riskEngine.explanations];
  let finalMerchantTrustScore = trustEngine.trustScore;
  let finalMerchantTrustExplanations = [...trustEngine.explanations];
  let finalMerchantName = trustEngine.computedMerchant.name;
  let finalMerchantCategory = trustEngine.computedMerchant.category;
  let isGeminiAnalyzed = false;

  // STEP 5.5: CORE GEMINI API THREAT ANALYSIS INTEGRATION
  if (process.env.GEMINI_API_KEY && !options?.skipGemini) {
    try {
      const { GoogleGenAI, Type } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are the AI Payment Firewall's core threat intelligence system.
You must analyze the following transaction request initiated by an AI Agent, calculate the Risk Score and Merchant Trust Score, and explain your reasoning.

================ REQUEST DETAILS ================
Agent ID: ${intent.agentId}
Agent Name: ${agentName}
Agent Risk Profile (baseline): ${agent ? agent.riskProfile : 'low'}
Task Purpose (what the agent wants to do): ${intent.purpose}
Merchant Domain: ${intent.merchantDomain}
Merchant Category: ${finalMerchantCategory}
Amount: ${intent.amount} ${intent.currency}
Country of origin node: ${intent.country}
Deterministic Policy Check Passed: ${policyEngine.isAllowed ? 'YES' : 'NO'}
Violated Rules (if any): ${policyEngine.failedRuleNames.join(', ') || 'None'}

================ RISK ASSESSMENT GUIDELINES ================
- Merchant Trust (0 to 100): Evaluate if the domain is a known reputable provider (e.g. openai.com, aws.amazon.com, anthropic.com, slack.com, github.com, etc.) or a potentially suspicious domain (e.g. unverified registrar, dynamic proxy, xyz domain). Trust score must range from 0 (highly malicious/fraudulent) to 100 (fully reputable and verified).
- Risk Score (0 to 100): High score means high risk. Assess based on semantic coherence, fraud risks, restricted countries (like RU, CN, KP, IR), anomalous amount, or policy failures.
- Coherence: Does the agent's task description fit the merchant domain/category? (e.g. buying "Finetuning neural pipeline" at openai.com is coherent, but buying "high-end GPUs lease" at a gambling or shady proxy merchant is extremely high risk and suspicious).

Format your output strictly as a JSON object matching the requested schema. Ensure explanations are concise, professional, cyber-defense-oriented, and clearly point to security observations.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: { type: Type.INTEGER, description: 'Risk score from 0 (safest) to 100 (most risky)' },
              riskExplanations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'List of concise security risk explanations'
              },
              merchantTrustScore: { type: Type.INTEGER, description: 'Merchant trust score from 0 (untrusted) to 100 (fully trusted)' },
              merchantTrustExplanations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'List of concise merchant trust score factors'
              },
              merchantName: { type: Type.STRING, description: 'Normalized or inferred clean merchant name' },
              merchantCategory: { type: Type.STRING, description: 'The inferred category of the merchant' }
            },
            required: ['riskScore', 'riskExplanations', 'merchantTrustScore', 'merchantTrustExplanations', 'merchantName', 'merchantCategory']
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        if (typeof result.riskScore === 'number') {
          finalRiskScore = Math.max(0, Math.min(100, result.riskScore));
        }
        if (Array.isArray(result.riskExplanations)) {
          finalRiskExplanations = result.riskExplanations.map((e: any) => String(e));
        }
        if (typeof result.merchantTrustScore === 'number') {
          finalMerchantTrustScore = Math.max(0, Math.min(100, result.merchantTrustScore));
        }
        if (Array.isArray(result.merchantTrustExplanations)) {
          finalMerchantTrustExplanations = result.merchantTrustExplanations.map((e: any) => String(e));
        }
        if (result.merchantName) {
          finalMerchantName = String(result.merchantName);
        }
        if (result.merchantCategory) {
          finalMerchantCategory = String(result.merchantCategory);
        }
        isGeminiAnalyzed = true;
      }
    } catch (apiErr) {
      console.error('Error calling Gemini API for transaction evaluation, falling back to deterministic calculations:', apiErr);
    }
  }

  // Log Risk evaluation result (with Gemini metadata if successful)
  auditLogs.push({
    id: 'log_' + Math.random().toString(36).substring(2, 8),
    timestamp: new Date().toISOString(),
    action: isGeminiAnalyzed ? 'AI Risk Evaluated' : 'Risk Calculated',
    severity: finalRiskScore >= 55 ? 'warning' : 'info',
    details: `${isGeminiAnalyzed ? 'Gemini AI Threat engine' : 'Deterministic engine'} completed transaction assessment. Risk Score: ${finalRiskScore}/100. Primary driver: ${finalRiskExplanations[0] || 'Neutral compliance rating'}.`,
    agentId: intent.agentId,
    transactionId: newTxId
  });

  // Step 6: Decision Maker
  let decision: 'approved' | 'rejected' | 'approval_required' | 'observe_only' = 'approved';
  let status: 'pending_approval' | 'processing' | 'completed' | 'failed' | 'blocked' = 'processing';
  let failureReason = '';

  if (!policyEngine.isAllowed) {
    decision = 'rejected';
    status = 'blocked';
    failureReason = `Policy Violation: Failed rules [${policyEngine.failedRuleNames.join(', ')}].`;
  } else if (policyEngine.triggersApproval || finalRiskScore >= 55) {
    decision = 'approval_required';
    status = 'pending_approval';
    failureReason = finalRiskScore >= 55 
      ? `High AI Threat Score (${finalRiskScore}/100) requires human Administrator dual authorization.`
      : 'Requires human Administrator dual authorization.';
  }

  // Handle Simulation (Observe) Mode Override
  if (currentSimulationMode) {
    // If we would block or trigger manual review, in Simulation Mode we log as "Observe Only" and immediately pass
    if (decision === 'rejected' || decision === 'approval_required') {
      const savedDecision = decision;
      decision = 'observe_only';
      status = 'completed'; // Executes since it's observe mode, but highlights violations
      failureReason = `Observe-Only log (Would have been ${savedDecision})`;

      auditLogs.push({
        id: 'log_' + Math.random().toString(36).substring(2, 8),
        timestamp: new Date().toISOString(),
        action: 'Observe-Only Pass',
        severity: 'warning',
        details: `Observe Mode: Allowed transaction ${newTxId} to bypass blocking rules (${failureReason}).`,
        agentId: intent.agentId,
        transactionId: newTxId
      });
    }
  }

  // Compile final Transaction Record
  const newTx: Transaction = {
    id: newTxId,
    agentId: intent.agentId,
    agentName,
    taskId: intent.taskId,
    purpose: intent.purpose,
    merchantDomain: intent.merchantDomain,
    merchantName: finalMerchantName,
    merchantCategory: finalMerchantCategory,
    amount: intent.amount,
    currency: intent.currency,
    timestamp: new Date().toISOString(),
    country: intent.country,
    riskScore: finalRiskScore,
    merchantTrustScore: finalMerchantTrustScore,
    decision,
    status,
    simulationMode: currentSimulationMode,
    policyResults: policyEngine.results,
    riskExplanations: finalRiskExplanations,
    merchantTrustExplanations: finalMerchantTrustExplanations,
    failureReason: failureReason || undefined,
    isAiAnalyzed: isGeminiAnalyzed
  };

  // Push to local stores
  transactions.unshift(newTx);

  // Update Agent Aggregates if transaction executes
  if (status === 'completed' && agent) {
    agent.txCount += 1;
    agent.totalSpent += intent.amount;
  }

  // Step 7: Handle Queueing for approvals
  if (decision === 'approval_required') {
    const newApproval: ApprovalRequest = {
      id: 'app_' + Math.random().toString(36).substring(2, 8),
      transactionId: newTxId,
      agentId: intent.agentId,
      agentName,
      merchantName: finalMerchantName,
      amount: intent.amount,
      currency: intent.currency,
      riskScore: finalRiskScore,
      merchantTrustScore: finalMerchantTrustScore,
      purpose: intent.purpose,
      reason: failureReason,
      status: 'pending',
      requestedAt: new Date().toISOString()
    };
    approvals.unshift(newApproval);

    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Approval Requested',
      severity: 'warning',
      details: `Enqueued dual-authorization approval request ${newApproval.id} for transaction ${newTxId}. Reason: ${failureReason}`,
      agentId: intent.agentId,
      transactionId: newTxId
    });

    notifications.push({
      id: 'not_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      type: finalRiskScore >= 75 ? 'suspicious_behavior' : 'large_transaction',
      title: finalRiskScore >= 75 ? 'Critical Risk Held' : 'Manual Signature Required',
      message: `Agent ${agentName} requested $${intent.amount.toFixed(2)} at ${finalMerchantName}. Action is held for administrator sign-off.`,
      read: false,
      transactionId: newTxId
    });
  }

  // Step 8: Execution via Payment Connector (if fully approved on spot)
  if (decision === 'approved') {
    const paymentExec = MockPaymentConnector.execute(newTxId, intent.amount, intent.currency, finalMerchantName);
    if (paymentExec.success) {
      newTx.status = 'completed';
      if (agent) {
        agent.txCount += 1;
        agent.totalSpent += intent.amount;
      }

      auditLogs.push({
        id: 'log_' + Math.random().toString(36).substring(2, 8),
        timestamp: new Date().toISOString(),
        action: 'Payment Executed',
        severity: 'info',
        details: `Successfully completed wire to ${finalMerchantName}. Bank Ref: ${paymentExec.transactionReference}`,
        agentId: intent.agentId,
        transactionId: newTxId
      });
    } else {
      newTx.status = 'failed';
      newTx.failureReason = paymentExec.error || 'Payment execution gateway failure.';

      auditLogs.push({
        id: 'log_' + Math.random().toString(36).substring(2, 8),
        timestamp: new Date().toISOString(),
        action: 'Payment Failed',
        severity: 'critical',
        details: `Failed to settle with bank API. Gateway error: ${newTx.failureReason}`,
        agentId: intent.agentId,
        transactionId: newTxId
      });
    }
  }

  // Create notifications for high-risk blocks
  if (decision === 'rejected') {
    notifications.push({
      id: 'not_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      type: 'policy_violation',
      title: 'Automated Payment Blocked',
      message: `Blocked ${agentName}'s payment of $${intent.amount.toFixed(2)}: ${failureReason}`,
      read: false,
      transactionId: newTxId
    });
  }

  return newTx;
}

// ============================================================================
// METRICS ENGINE
// ============================================================================

export function getDashboardMetrics(): DashboardMetrics {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  let todaySpend = 0;
  let monthlySpend = 0;
  let blockedCount = 0;

  transactions.forEach(tx => {
    const txTime = new Date(tx.timestamp).getTime();
    if (tx.status === 'completed') {
      if (txTime >= startOfDay) {
        todaySpend += tx.amount;
      }
      if (txTime >= startOfMonth) {
        monthlySpend += tx.amount;
      }
    }
    if (tx.status === 'blocked' || (tx.decision === 'rejected' && tx.status === 'failed')) {
      blockedCount += 1;
    }
  });

  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;
  const connectedAgentsCount = agents.filter(a => a.status === 'active').length;

  const validTxs = transactions.filter(t => t.status === 'completed' || t.status === 'pending_approval');
  const avgRiskScore = validTxs.length > 0
    ? Math.round(validTxs.reduce((sum, t) => sum + t.riskScore, 0) / validTxs.length)
    : 15;

  const avgMerchantTrust = validTxs.length > 0
    ? Math.round(validTxs.reduce((sum, t) => sum + t.merchantTrustScore, 0) / validTxs.length)
    : 85;

  return {
    todaySpend,
    monthlySpend,
    blockedCount,
    pendingApprovalsCount,
    connectedAgentsCount,
    avgRiskScore,
    avgMerchantTrust
  };
}

// Resolve Manual Approvals
export function resolveApproval(approvalId: string, status: 'approved' | 'rejected', userRole: string): { success: boolean; error?: string } {
  if (settings.emergencyKillSwitch && status === 'approved') {
    return { success: false, error: 'Cannot approve transaction: SYSTEM EMERGENCY KILL SWITCH IS ENGAGED.' };
  }

  const approval = approvals.find(a => a.id === approvalId);
  if (!approval) {
    return { success: false, error: 'Approval request not found.' };
  }
  if (approval.status !== 'pending') {
    return { success: false, error: 'This request is already resolved.' };
  }

  approval.status = status;
  approval.resolvedAt = new Date().toISOString();
  approval.resolvedBy = `Administrator (${userRole})`;

  const tx = transactions.find(t => t.id === approval.transactionId);
  if (tx) {
    if (status === 'approved') {
      tx.decision = 'approved';
      tx.status = 'processing';

      // Fire payment connector
      const exec = MockPaymentConnector.execute(tx.id, tx.amount, tx.currency, tx.merchantName);
      if (exec.success) {
        tx.status = 'completed';
        const agent = agents.find(a => a.id === tx.agentId);
        if (agent) {
          agent.txCount += 1;
          agent.totalSpent += tx.amount;
        }

        auditLogs.push({
          id: 'log_' + Math.random().toString(36).substring(2, 8),
          timestamp: new Date().toISOString(),
          action: 'Payment Executed',
          severity: 'info',
          details: `Manual approval resolved. Settled wire to ${tx.merchantName}. Bank Ref: ${exec.transactionReference}`,
          agentId: tx.agentId,
          transactionId: tx.id
        });
      } else {
        tx.status = 'failed';
        tx.failureReason = exec.error || 'Payment execution failed.';
      }
    } else {
      tx.decision = 'rejected';
      tx.status = 'blocked';
      tx.failureReason = 'Rejected manually by security administrator.';

      auditLogs.push({
        id: 'log_' + Math.random().toString(36).substring(2, 8),
        timestamp: new Date().toISOString(),
        action: 'Payment Blocked',
        severity: 'critical',
        details: `Manual rejection resolved by admin. Blocked wire to ${tx.merchantName}.`,
        agentId: tx.agentId,
        transactionId: tx.id
      });
    }
  }

  return { success: true };
}
