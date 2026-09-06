/**
 * firestore-api.ts
 * All Firestore CRUD operations used by the API serverless function.
 * This replaces the in-memory arrays from firewall-db.ts for Vercel deployments.
 */

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// ─── Initialize Firebase Admin (serverless-safe) ─────────────────────────────
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = getFirestore();

// ─── Collection References ────────────────────────────────────────────────────
const AGENTS       = 'agents';
const POLICIES     = 'policies';
const MERCHANTS    = 'merchants';
const TRANSACTIONS = 'transactions';
const APPROVALS    = 'approvals';
const AUDIT_LOGS   = 'auditLogs';
const NOTIFICATIONS = 'notifications';
const SETTINGS     = 'settings';
const USERS        = 'users';

// ─── Helpers ──────────────────────────────────────────────────────────────────
async function getAll(collection: string) {
  const snap = await db.collection(collection).orderBy('__name__').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function getById(collection: string, id: string) {
  const doc = await db.collection(collection).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

async function setDoc(collection: string, id: string, data: any) {
  await db.collection(collection).doc(id).set(data, { merge: true });
  return { id, ...data };
}

async function updateDoc(collection: string, id: string, data: any) {
  await db.collection(collection).doc(id).update(data);
  const doc = await db.collection(collection).doc(id).get();
  return { id: doc.id, ...doc.data() };
}

async function deleteDoc(collection: string, id: string) {
  await db.collection(collection).doc(id).delete();
}

async function addDoc(collection: string, data: any) {
  const ref = await db.collection(collection).add(data);
  return { id: ref.id, ...data };
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export async function getSettings() {
  const doc = await db.collection(SETTINGS).doc('global').get();
  if (!doc.exists) {
    const defaults = {
      simulationMode: false,
      organizationName: 'Acme Cyber-Defense Corp',
      emergencyKillSwitch: false,
      notifyEmail: 'secops@acme-cyberdefense.com',
      webhookUrl: 'https://api.acme-cyberdefense.com/firewall-alerts'
    };
    await db.collection(SETTINGS).doc('global').set(defaults);
    return defaults;
  }
  return doc.data()!;
}

export async function updateSettings(data: any) {
  await db.collection(SETTINGS).doc('global').set(data, { merge: true });
  return getSettings();
}

// ─── Users (auth) ─────────────────────────────────────────────────────────────
export async function findUser(username: string, password: string) {
  const snap = await db.collection(USERS)
    .where('username', '==', username)
    .where('password', '==', password)
    .limit(1).get();
  if (snap.empty) return null;
  return snap.docs[0].data();
}

// ─── Agents ───────────────────────────────────────────────────────────────────
export async function getAgents(killSwitch: boolean) {
  const docs = await getAll(AGENTS);
  if (killSwitch) return docs.map((a: any) => ({ ...a, status: 'inactive' }));
  return docs;
}

export async function getAgent(id: string) {
  return getById(AGENTS, id);
}

export async function createAgent(data: any) {
  await db.collection(AGENTS).doc(data.id).set(data);
  return data;
}

export async function updateAgent(id: string, data: any) {
  return updateDoc(AGENTS, id, data);
}

export async function deleteAgent(id: string) {
  return deleteDoc(AGENTS, id);
}

// ─── Policies ─────────────────────────────────────────────────────────────────
export async function getPolicies() {
  return getAll(POLICIES);
}

export async function createPolicy(data: any) {
  await db.collection(POLICIES).doc(data.id).set(data);
  return data;
}

export async function updatePolicy(id: string, data: any) {
  return updateDoc(POLICIES, id, data);
}

export async function deletePolicy(id: string) {
  return deleteDoc(POLICIES, id);
}

// ─── Merchants ────────────────────────────────────────────────────────────────
export async function getMerchantByDomain(domain: string) {
  const snap = await db.collection(MERCHANTS)
    .where('domain', '==', domain.toLowerCase()).limit(1).get();
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function getMerchants() {
  return getAll(MERCHANTS);
}

// ─── Transactions ─────────────────────────────────────────────────────────────
export async function getTransactions(filters?: { search?: string; agentId?: string; status?: string }) {
  let query: any = db.collection(TRANSACTIONS).orderBy('timestamp', 'desc');
  if (filters?.agentId) query = query.where('agentId', '==', filters.agentId);
  if (filters?.status)  query = query.where('status',  '==', filters.status);

  const snap = await query.get();
  let docs = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));

  if (filters?.search) {
    const q = filters.search.toLowerCase();
    docs = docs.filter((t: any) =>
      t.merchantName?.toLowerCase().includes(q) ||
      t.merchantDomain?.toLowerCase().includes(q) ||
      t.purpose?.toLowerCase().includes(q) ||
      t.id?.toLowerCase().includes(q) ||
      t.agentName?.toLowerCase().includes(q)
    );
  }
  return docs;
}

export async function getTransaction(id: string) {
  return getById(TRANSACTIONS, id);
}

export async function createTransaction(data: any) {
  await db.collection(TRANSACTIONS).doc(data.id).set(data);
  return data;
}

export async function updateTransaction(id: string, data: any) {
  return updateDoc(TRANSACTIONS, id, data);
}

// ─── Approvals ────────────────────────────────────────────────────────────────
export async function getApprovals() {
  return getAll(APPROVALS);
}

export async function getApproval(id: string) {
  return getById(APPROVALS, id);
}

export async function createApproval(data: any) {
  await db.collection(APPROVALS).doc(data.id).set(data);
  return data;
}

export async function resolveApproval(id: string, status: 'approved' | 'rejected', resolvedBy: string) {
  const approval: any = await getById(APPROVALS, id);
  if (!approval) return { success: false, error: 'Approval not found' };
  if (approval.status !== 'pending') return { success: false, error: 'Already resolved' };

  await db.collection(APPROVALS).doc(id).update({
    status,
    resolvedAt: new Date().toISOString(),
    resolvedBy
  });

  // Update the transaction status
  const txStatus = status === 'approved' ? 'completed' : 'blocked';
  await db.collection(TRANSACTIONS).doc(approval.transactionId).update({ status: txStatus });

  return { success: true };
}

// ─── Audit Logs ───────────────────────────────────────────────────────────────
export async function getAuditLogs() {
  const snap = await db.collection(AUDIT_LOGS).orderBy('timestamp', 'desc').limit(200).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addAuditLog(data: any) {
  const id = 'log_' + Math.random().toString(36).substring(2, 8);
  await db.collection(AUDIT_LOGS).doc(id).set({ id, ...data });
  return { id, ...data };
}

// ─── Notifications ────────────────────────────────────────────────────────────
export async function getNotifications() {
  const snap = await db.collection(NOTIFICATIONS).orderBy('timestamp', 'desc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function markAllNotificationsRead() {
  const snap = await db.collection(NOTIFICATIONS).where('read', '==', false).get();
  const batch = db.batch();
  snap.docs.forEach(d => batch.update(d.ref, { read: true }));
  await batch.commit();
}

export async function addNotification(data: any) {
  const id = 'not_' + Math.random().toString(36).substring(2, 8);
  await db.collection(NOTIFICATIONS).doc(id).set({ id, ...data });
}

// ─── Dashboard Metrics ────────────────────────────────────────────────────────
export async function getDashboardMetrics() {
  const [txDocs, agentDocs, approvalDocs] = await Promise.all([
    db.collection(TRANSACTIONS).get(),
    db.collection(AGENTS).get(),
    db.collection(APPROVALS).where('status', '==', 'pending').get()
  ]);

  const txs = txDocs.docs.map(d => d.data() as any);
  const today = new Date().toDateString();

  const todaySpend = txs
    .filter(t => t.status === 'completed' && new Date(t.timestamp).toDateString() === today)
    .reduce((s: number, t: any) => s + (t.amount || 0), 0);

  const monthlySpend = txs
    .filter(t => t.status === 'completed')
    .reduce((s: number, t: any) => s + (t.amount || 0), 0);

  const blocked = txs.filter(t => t.status === 'blocked').length;
  const riskScores = txs.map((t: any) => t.riskScore || 0);
  const trustScores = txs.map((t: any) => t.merchantTrustScore || 0);

  return {
    todaySpend,
    monthlySpend,
    blockedCount: blocked,
    pendingApprovalsCount: approvalDocs.size,
    connectedAgentsCount: agentDocs.docs.filter(d => d.data().status === 'active').length,
    avgRiskScore: riskScores.length ? Math.round(riskScores.reduce((a: number, b: number) => a + b, 0) / riskScores.length) : 15,
    avgMerchantTrust: trustScores.length ? Math.round(trustScores.reduce((a: number, b: number) => a + b, 0) / trustScores.length) : 85
  };
}
