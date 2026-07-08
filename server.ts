import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  agents,
  policies,
  merchants,
  transactions,
  approvals,
  auditLogs,
  notifications,
  settings,
  processPaymentIntent,
  getDashboardMetrics,
  resolveApproval,
  RawAIRequestPayload
} from './src/lib/firewall-db';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Database of users stored in the database
  const dbUsers = [
    {
      username: 'admin',
      password: 'admin123',
      name: 'Sarah Connor',
      email: 'sconnor@acme-cyberdefense.com',
      role: 'Administrator',
      organization: 'Acme Cyber-Defense Corp'
    },
    {
      username: 'finance',
      password: 'finance123',
      name: 'John Connor',
      email: 'jconnor@acme-cyberdefense.com',
      role: 'Finance Manager',
      organization: 'Acme Cyber-Defense Corp'
    },
    {
      username: 'security',
      password: 'security123',
      name: 'Miles Dyson',
      email: 'mdyson@acme-cyberdefense.com',
      role: 'Security Analyst',
      organization: 'Acme Cyber-Defense Corp'
    },
    {
      username: 'viewer',
      password: 'viewer123',
      name: 'Marcus Wright',
      email: 'mwright@acme-cyberdefense.com',
      role: 'Viewer',
      organization: 'Acme Cyber-Defense Corp'
    }
  ];

  // Simulating user session state (initially null so they must log in first)
  let currentUser: any = null;

  // ==========================================================================
  // REST API ENDPOINTS
  // ==========================================================================

  // Authentication
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    const foundUser = dbUsers.find(
      u => u.username === username && u.password === password
    );

    if (!foundUser) {
      return res.status(401).json({ success: false, message: 'Access Denied: Invalid cyber signature or password.' });
    }

    currentUser = {
      id: `user_${foundUser.role.toLowerCase().replace(' ', '_')}_01`,
      name: foundUser.name,
      email: foundUser.email,
      role: foundUser.role,
      organization: foundUser.organization
    };

    res.json({ success: true, token: 'simulated_jwt_token_header_xxx', user: currentUser });
  });

  app.post('/api/logout', (req, res) => {
    currentUser = null;
    res.json({ success: true, message: 'Logged out successfully' });
  });

  app.get('/api/me', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    res.json(currentUser);
  });

  // AI Agents CRUD & Key Management
  app.get('/api/agents', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.json(agents.map(a => ({ ...a, status: 'inactive' as const })));
    }
    res.json(agents);
  });

  app.post('/api/agents', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: New agent registration is blocked during emergency shutdown.' });
    }
    const { name, riskProfile } = req.body;
    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Agent name is required.' });
    }

    const newAgentId = 'agent_' + Math.random().toString(36).substring(2, 8);
    const hexKey = 'apf_live_' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const hexSecret = 'apf_sec_' + Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const newAgent = {
      id: newAgentId,
      name,
      status: 'active' as const,
      apiKey: hexKey,
      secret: hexSecret,
      riskProfile: (riskProfile || 'low') as 'low' | 'medium' | 'high',
      lastSeen: 'Never',
      createdAt: new Date().toISOString(),
      txCount: 0,
      totalSpent: 0
    };

    agents.push(newAgent);

    // Audit Log
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Agent Registered',
      severity: 'info',
      details: `Registered new AI agent '${name}' (${newAgentId}) with low-risk baseline profile.`,
      agentId: newAgentId
    });

    res.status(201).json(newAgent);
  });

  app.patch('/api/agents/:id', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Agent parameters cannot be updated during emergency shutdown.' });
    }
    const { id } = req.params;
    const { status, riskProfile, name } = req.body;
    const agent = agents.find(a => a.id === id);

    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Agent not found.' });
    }

    if (status !== undefined) agent.status = status;
    if (riskProfile !== undefined) agent.riskProfile = riskProfile;
    if (name !== undefined) agent.name = name;

    // Audit Log
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Agent Updated',
      severity: 'info',
      details: `Updated parameters for Agent ${agent.name} (${id}). Status: ${agent.status}, RiskProfile: ${agent.riskProfile}.`,
      agentId: id
    });

    res.json(agent);
  });

  app.delete('/api/agents/:id', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Agent removal is disabled during emergency shutdown.' });
    }
    const { id } = req.params;
    const idx = agents.findIndex(a => a.id === id);

    if (idx === -1) {
      return res.status(404).json({ status: 'error', message: 'Agent not found.' });
    }

    const removed = agents.splice(idx, 1)[0];

    // Audit Log
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Agent Deleted',
      severity: 'warning',
      details: `Permanently removed AI agent registration for '${removed.name}' (${id}). All future requests will fail signature verification.`,
      agentId: id
    });

    res.json({ success: true, message: 'Agent deleted.' });
  });

  app.post('/api/agents/:id/rotate-key', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Key rotations are blocked during emergency shutdown.' });
    }
    const { id } = req.params;
    const agent = agents.find(a => a.id === id);

    if (!agent) {
      return res.status(404).json({ status: 'error', message: 'Agent not found.' });
    }

    const oldKey = agent.apiKey;
    const newKey = 'apf_live_' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newSecret = 'apf_sec_' + Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    agent.apiKey = newKey;
    agent.secret = newSecret;

    // Audit Log
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'API Key Rotated',
      severity: 'warning',
      details: `Rotated API credentials for ${agent.name} (${id}). Revoked old key ending with ...${oldKey.slice(-4)}. Issued secure SHA key.`,
      agentId: id
    });

    res.json({ apiKey: newKey, secret: newSecret });
  });

  // Policies CRUD
  app.get('/api/policies', (req, res) => {
    res.json(policies);
  });

  app.post('/api/policies', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Security policies cannot be created during emergency shutdown.' });
    }
    const {
      name,
      maxTransactionAmount,
      dailySpendLimit,
      monthlySpendLimit,
      allowlistedMerchants,
      blocklistedMerchants,
      countryRestrictions,
      timeRestrictionStart,
      timeRestrictionEnd,
      approvalThreshold,
      department
    } = req.body;

    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Policy name is required.' });
    }

    const newPolicy = {
      id: 'pol_' + Math.random().toString(36).substring(2, 8),
      name,
      maxTransactionAmount: Number(maxTransactionAmount || 1000),
      dailySpendLimit: Number(dailySpendLimit || 5000),
      monthlySpendLimit: Number(monthlySpendLimit || 20000),
      allowlistedMerchants: Array.isArray(allowlistedMerchants) ? allowlistedMerchants : [],
      blocklistedMerchants: Array.isArray(blocklistedMerchants) ? blocklistedMerchants : [],
      countryRestrictions: Array.isArray(countryRestrictions) ? countryRestrictions : [],
      timeRestrictionStart: timeRestrictionStart || '',
      timeRestrictionEnd: timeRestrictionEnd || '',
      maxRequestsPerHour: 20,
      approvalThreshold: Number(approvalThreshold || 500),
      currency: 'USD',
      department: department || 'General Operations',
      isActive: true
    };

    policies.push(newPolicy);

    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Policy Created',
      severity: 'info',
      details: `Created custom policy: '${name}' governing department '${newPolicy.department}'. Threshold set to $${newPolicy.approvalThreshold}.`
    });

    res.status(201).json(newPolicy);
  });

  app.patch('/api/policies/:id', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Policies are read-only during emergency shutdown.' });
    }
    const { id } = req.params;
    const policy = policies.find(p => p.id === id);

    if (!policy) {
      return res.status(404).json({ status: 'error', message: 'Policy not found.' });
    }

    Object.assign(policy, req.body);

    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Policy Updated',
      severity: 'warning',
      details: `Updated parameters for Policy rule '${policy.name}' (${id}). Toggle Active: ${policy.isActive}.`
    });

    res.json(policy);
  });

  app.delete('/api/policies/:id', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: Policy records are protected during emergency shutdown.' });
    }
    const { id } = req.params;
    const idx = policies.findIndex(p => p.id === id);

    if (idx === -1) {
      return res.status(404).json({ status: 'error', message: 'Policy not found.' });
    }

    const removed = policies.splice(idx, 1)[0];

    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'Policy Deleted',
      severity: 'warning',
      details: `Deleted compliance policy rule: '${removed.name}' (${id}).`
    });

    res.json({ success: true, message: 'Policy deleted.' });
  });

  // Transactions & AI Payment-Intent Gateways
  app.get('/api/transactions', (req, res) => {
    const { search, agentId, status } = req.query;
    let filtered = [...transactions];

    if (agentId) {
      filtered = filtered.filter(t => t.agentId === agentId);
    }
    if (status) {
      filtered = filtered.filter(t => t.status === status);
    }
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(t =>
        t.merchantName.toLowerCase().includes(q) ||
        t.merchantDomain.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.agentName.toLowerCase().includes(q)
      );
    }

    res.json(filtered);
  });

  app.get('/api/transactions/:id', (req, res) => {
    const tx = transactions.find(t => t.id === req.params.id);
    if (!tx) {
      return res.status(404).json({ status: 'error', message: 'Transaction not found.' });
    }
    res.json(tx);
  });

  // UNIFIED PAYMENT INTENT ENDPOINT FOR AI AGENTS (Adapters trigger here)
  app.post('/api/payment-intent', async (req, res) => {
    const payload = req.body as RawAIRequestPayload;

    if (!payload.agentId) {
      return res.status(400).json({
        status: 'error',
        error_code: 'MISSING_AGENT_ID',
        message: 'A valid agentId is required to verify cryptographic key schemas.'
      });
    }

    try {
      const transactionResult = await processPaymentIntent(payload);

      // Return standard detailed payload
      res.status(200).json({
        status: transactionResult.status === 'completed' ? 'success' : 'held_or_failed',
        transaction: transactionResult
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'error',
        error_code: 'PIPELINE_ERROR',
        message: err.message || 'Centralized firewall pipeline encountered an unexpected error.',
        details: err.stack
      });
    }
  });

  // Approvals Manual REVIEW Queue
  app.get('/api/approvals', (req, res) => {
    res.json(approvals);
  });

  app.post('/api/approvals/:id/approve', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: The dual-signature queue is frozen during shutdown.' });
    }
    const { id } = req.params;
    const result = resolveApproval(id, 'approved', currentUser.role);

    if (!result.success) {
      return res.status(400).json({ status: 'error', message: result.error });
    }

    res.json({ success: true, message: 'Transaction manually approved and sent to settlement.' });
  });

  app.post('/api/approvals/:id/reject', (req, res) => {
    if (settings.emergencyKillSwitch) {
      return res.status(400).json({ status: 'error', message: 'Firewall Lockdown: The dual-signature queue is frozen during shutdown.' });
    }
    const { id } = req.params;
    const result = resolveApproval(id, 'rejected', currentUser.role);

    if (!result.success) {
      return res.status(400).json({ status: 'error', message: result.error });
    }

    res.json({ success: true, message: 'Transaction blocked and signature cancelled.' });
  });

  // Merchant trust info lookup
  app.get('/api/merchant/trust-score/:domain', (req, res) => {
    const { domain } = req.params;
    const m = merchants.find(item => item.domain.toLowerCase() === domain.toLowerCase());
    if (m) {
      return res.json(m);
    }
    // If not exists, simulate quick details
    const isSuspicious = domain.endsWith('.xyz') || domain.endsWith('.cc');
    res.json({
      id: 'mer_temp',
      name: domain.split('.')[0].toUpperCase(),
      domain: domain,
      trustScore: isSuspicious ? 12 : 72,
      httpsEnabled: true,
      sslCertValid: true,
      domainAgeYears: isSuspicious ? 1 : 5,
      threatIntelFlagged: isSuspicious,
      threatIntelDetails: isSuspicious ? 'Flagged on registrar watchlists.' : 'No flagged reports.',
      historicalPurchasesCount: 0,
      historicalFraudCount: 0,
      category: 'Software Node'
    });
  });

  // Analytics
  app.get('/api/analytics/dashboard', (req, res) => {
    const kpis = getDashboardMetrics();

    // Chart 1: Time Series Daily Spend
    const dailySpendSeries = [
      { date: 'June 28', Approved: 3100, Blocked: 200, SimBlocked: 0 },
      { date: 'June 29', Approved: 4200, Blocked: 1500, SimBlocked: 0 },
      { date: 'June 30', Approved: 2900, Blocked: 0, SimBlocked: 850 },
      { date: 'July 01', Approved: 5600, Blocked: 850, SimBlocked: 0 },
      { date: 'July 02', Approved: 7100, Blocked: 1200, SimBlocked: 2500 },
      { date: 'July 03', Approved: 4800, Blocked: 0, SimBlocked: 0 },
      { date: 'July 04 (Today)', Approved: kpis.todaySpend, Blocked: kpis.blockedCount * 450, SimBlocked: 0 }
    ];

    // Chart 2: Merchant distribution category
    const merchantDistribution = [
      { name: 'Amazon Web Services', value: 45 },
      { name: 'OpenAI API Platform', value: 35 },
      { name: 'GitHub Enterprise', value: 15 },
      { name: 'Gifts Galore', value: 5 }
    ];

    // Chart 3: Agent Risk Distribution
    const riskTrend = [
      { time: '09:00', risk: 14, trust: 95 },
      { time: '11:00', risk: 38, trust: 80 },
      { time: '13:00', risk: 42, trust: 65 },
      { time: '15:00', risk: 18, trust: 98 },
      { time: '17:00', risk: kpis.avgRiskScore, trust: kpis.avgMerchantTrust }
    ];

    res.json({
      kpis,
      dailySpendSeries,
      merchantDistribution,
      riskTrend
    });
  });

  // Audit Log List
  app.get('/api/audit-logs', (req, res) => {
    res.json(auditLogs);
  });

  // Notifications
  app.get('/api/notifications', (req, res) => {
    res.json(notifications);
  });

  app.post('/api/notifications/read-all', (req, res) => {
    notifications.forEach(n => n.read = true);
    res.json({ success: true });
  });

  // Settings
  app.get('/api/settings', (req, res) => {
    res.json(settings);
  });

  // Unified Sync Endpoint
  app.get('/api/sync', (req, res) => {
    const kpis = getDashboardMetrics();

    const dailySpendSeries = [
      { date: 'June 28', Approved: 3100, Blocked: 200, SimBlocked: 0 },
      { date: 'June 29', Approved: 4200, Blocked: 1500, SimBlocked: 0 },
      { date: 'June 30', Approved: 2900, Blocked: 0, SimBlocked: 850 },
      { date: 'July 01', Approved: 5600, Blocked: 850, SimBlocked: 0 },
      { date: 'July 02', Approved: 7100, Blocked: 1200, SimBlocked: 2500 },
      { date: 'July 03', Approved: 4800, Blocked: 0, SimBlocked: 0 },
      { date: 'July 04 (Today)', Approved: kpis.todaySpend, Blocked: kpis.blockedCount * 450, SimBlocked: 0 }
    ];

    const merchantDistribution = [
      { name: 'Amazon Web Services', value: 45 },
      { name: 'OpenAI API Platform', value: 35 },
      { name: 'GitHub Enterprise', value: 15 },
      { name: 'Gifts Galore', value: 5 }
    ];

    const riskTrend = [
      { time: '09:00', risk: 14, trust: 95 },
      { time: '11:00', risk: 38, trust: 80 },
      { time: '13:00', risk: 42, trust: 65 },
      { time: '15:00', risk: 18, trust: 98 },
      { time: '17:00', risk: kpis.avgRiskScore, trust: kpis.avgMerchantTrust }
    ];

    res.json({
      currentUser,
      dash: {
        kpis,
        dailySpendSeries,
        merchantDistribution,
        riskTrend
      },
      agents: settings.emergencyKillSwitch ? agents.map(a => ({ ...a, status: 'inactive' as const })) : agents,
      policies,
      transactions,
      approvals,
      auditLogs,
      notifications,
      settings
    });
  });

  app.post('/api/settings', (req, res) => {
    Object.assign(settings, req.body);

    // Audit settings change
    auditLogs.push({
      id: 'log_' + Math.random().toString(36).substring(2, 8),
      timestamp: new Date().toISOString(),
      action: 'System Settings Updated',
      severity: 'critical',
      details: `Firewall system settings modified by Admin. Mode toggled to Simulation: ${settings.simulationMode}. Emergency Kill-Switch: ${settings.emergencyKillSwitch}.`
    });

    res.json(settings);
  });

  // Reset/Seed demo endpoint
  app.post('/api/seed-simulated-payment', async (req, res) => {
    const { provider, amount, domain, purpose, agentId, country } = req.body;

    const dummyRequest: RawAIRequestPayload = {
      provider: provider || 'chatgpt',
      agentId: agentId || 'agent_01j2f8',
      taskId: 'task_user_sim_' + Math.floor(Math.random() * 1000),
      payload: {
        payment_details: {
          dest: domain || 'openai.com',
          value: Number(amount || 45),
          desc: purpose || 'Finetuning neural pipeline iteration',
          country: country || 'US'
        }
      }
    };

    const tx = await processPaymentIntent(dummyRequest);
    res.json(tx);
  });

  // Sandbox Gemini API Live Interrogation
  app.post('/api/evaluate-sandbox-gemini', async (req, res) => {
    const { agentId, domain, category, purpose, amount, country } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({
        error: "Missing GEMINI_API_KEY environment variable. Please go to the 'Settings' menu in your AI Studio builder, choose 'API Keys', and provide or connect your Gemini API Key to enable live interrogations."
      });
    }

    const agent = agents.find(a => a.id === agentId);
    const agentName = agent ? agent.name : 'Unknown Agent';
    const riskProfile = agent ? agent.riskProfile : 'low';

    const prompt = `You are the AI Payment Firewall's core threat intelligence system.
You must analyze the following transaction request initiated by an AI Agent, calculate the Risk Score and Merchant Trust Score, and explain your reasoning.

================ REQUEST DETAILS ================
Agent ID: ${agentId}
Agent Name: ${agentName}
Agent Risk Profile (baseline): ${riskProfile}
Task Purpose (what the agent wants to do): ${purpose}
Merchant Domain: ${domain}
Merchant Category: ${category || 'Unclassified'}
Amount: ${amount} USD
Country of origin node: ${country || 'US'}

================ RISK ASSESSMENT GUIDELINES ================
- Merchant Trust (0 to 100): Evaluate if the domain is a known reputable provider (e.g. openai.com, aws.amazon.com, anthropic.com, slack.com, github.com, etc.) or a potentially suspicious domain (e.g. unverified registrar, dynamic proxy, xyz domain). Trust score must range from 0 (highly malicious/fraudulent) to 100 (fully reputable and verified).
- Risk Score (0 to 100): High score means high risk. Assess based on semantic coherence, fraud risks, restricted countries (like RU, CN, KP, IR), anomalous amount, or policy failures.
- Coherence: Does the agent's task description fit the merchant domain/category? (e.g. buying "Finetuning neural pipeline" at openai.com is coherent, but buying "high-end GPUs lease" at a gambling or shady proxy merchant is extremely high risk and suspicious).

Format your output strictly as a JSON object matching the requested schema. Ensure explanations are concise, professional, cyber-defense-oriented, and clearly point to security observations.`;

    const startTime = Date.now();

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

      const endTime = Date.now();
      const timing = endTime - startTime;

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json({
          prompt,
          response: result,
          timing,
          success: true
        });
      } else {
        throw new Error("No response content returned from Gemini model.");
      }
    } catch (err: any) {
      console.error('Error in sandbox Gemini evaluation route:', err);
      return res.status(500).json({
        error: `Gemini API Interrogation Error: ${err.message || err}`
      });
    }
  });

  // ==========================================================================
  // VITE DEVELOPMENT vs PRODUCTION STATIC ASSET SERVING
  // ==========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);

    // Dynamic wildcard SPA fallback handler in development mode
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) {
        return next();
      }
      try {
        const fs = await import('fs');
        let template = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start background log generator: 2 to 3 simulated logs every 10 seconds
  function startBackgroundLogGenerator() {
    console.log('Background Log Generator initialized: 2-3 logs will be generated every 10 seconds.');
    
    const samplePayloads = [
      {
        provider: 'chatgpt' as const,
        payloads: [
          { dest: 'openai.com', value: 120, desc: 'API usage payment: fine-tuning iteration', country: 'US' },
          { dest: 'openai.com', value: 45, desc: 'Enterprise chat model seat license renewal', country: 'US' },
          { dest: 'huggingface.co', value: 350, desc: 'Model repository weights downloading compute', country: 'US' }
        ]
      },
      {
        provider: 'claude' as const,
        payloads: [
          { merchant_url: 'anthropic.com', recipient_name: 'Anthropic SDK Client', segment: 'AI Services', price_amount: 85, unit: 'USD', reason_code: 'API credits replenishment', geo_code: 'US' },
          { merchant_url: 'vercel.com', recipient_name: 'Vercel Deployment Pipeline', segment: 'Development Tool', price_amount: 20, unit: 'USD', reason_code: 'Edge compute capacity scaling', geo_code: 'US' }
        ]
      },
      {
        provider: 'gemini' as const,
        payloads: [
          { domainAddress: 'google.com', providerName: 'Google Cloud Platform', industryGroup: 'Cloud Provider', billingValue: '450', isoCurrency: 'USD', operationalPurpose: 'Workspace compute upgrade', nodeLocation: 'US' },
          { domainAddress: 'aws.amazon.com', providerName: 'Amazon Web Services', industryGroup: 'Cloud Provider', billingValue: '85', isoCurrency: 'USD', operationalPurpose: 'DynamoDB partition write capacity lease', nodeLocation: 'US' }
        ]
      },
      {
        provider: 'langchain' as const,
        payloads: [
          { domain: 'github.com', name: 'GitHub Enterprise Sales', category: 'Development Tool', total: '150', currencyCode: 'USD', objective: 'Team Copilot seats subscription', country: 'US' },
          { domain: 'supervps-china.xyz', name: 'Super VPS China', category: 'Unverified Infrastructure', total: '99', currencyCode: 'USD', objective: 'Dynamic routing node server host', country: 'CN' }
        ]
      },
      {
        provider: 'custom' as const,
        payloads: [
          { merchantDomain: 'slack.com', merchantName: 'Slack Technologies', merchantCategory: 'SaaS Tools', amount: '60', currency: 'USD', purpose: 'Slack API webhook notification pipeline integration', country: 'US' },
          { merchantDomain: 'shadycredentials.net', merchantName: 'Shady Credentials Bot', merchantCategory: 'Unverified Infrastructure', amount: '120', currency: 'USD', purpose: 'Auto-rotating proxy credentials lease', country: 'RU' },
          { merchantDomain: 'gamblingbot.biz', merchantName: 'Gambling Bot Inc', merchantCategory: 'General Merchandise', amount: '500', currency: 'USD', purpose: 'Task solver rewards disbursement test', country: 'KP' }
        ]
      }
    ];

    setInterval(() => {
      // Determine count of logs to generate (2 or 3)
      const count = Math.floor(Math.random() * 2) + 2; // 2 or 3
      
      // Get currently active agents
      const activeAgents = agents.filter(a => a.status === 'active');
      if (activeAgents.length === 0) return;

      for (let i = 0; i < count; i++) {
        // Stagger generation by short timeouts to have distinct timestamp sequences
        setTimeout(() => {
          // Select a random agent
          const agent = activeAgents[Math.floor(Math.random() * activeAgents.length)];
          
          // Select random provider and payload templates
          const template = samplePayloads[Math.floor(Math.random() * samplePayloads.length)];
          const payloadData = template.payloads[Math.floor(Math.random() * template.payloads.length)];
          
          // Construct request
          const dummyRequest: RawAIRequestPayload = {
            provider: template.provider,
            agentId: agent.id,
            taskId: 'task_sim_' + Math.floor(Math.random() * 100000),
            payload: payloadData,
            apiKey: agent.apiKey,
            nonce: 'sim_' + Math.random().toString(36).substring(2, 10),
            timestamp: new Date().toISOString()
          };

          try {
            processPaymentIntent(dummyRequest, { skipGemini: true }).catch(err => {
              console.error('Error in async simulated logging transaction promise:', err);
            });
          } catch (err) {
            console.error('Error generating simulated logging transaction:', err);
          }
        }, i * 2000); // stagger by 2s, 4s, etc.
      }
    }, 10000);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Payment Firewall Server booting up on http://0.0.0.0:${PORT}`);
    startBackgroundLogGenerator();
  });
}

startServer().catch(err => {
  console.error('Fatal failure launching Express + Vite server:', err);
});
