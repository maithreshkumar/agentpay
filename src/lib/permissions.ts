export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Administrator': [
    'dashboard',
    'ai-lab',
    'agents',
    'policies',
    'transactions',
    'approvals',
    'merchant-trust',
    'live-monitor',
    'analytics',
    'audit',
    'settings'
  ],
  'Finance Manager': [
    'dashboard',
    'ai-lab',
    'approvals',
    'audit'
  ],
  'Security Analyst': [
    'dashboard',
    'ai-lab',
    'agents',
    'policies',
    'transactions',
    'live-monitor',
    'merchant-trust',
    'analytics',
    'audit'
  ],
  'Viewer': [
    'dashboard',
    'ai-lab',
    'transactions',
    'merchant-trust',
    'analytics',
    'audit'
  ]
};

export type Role = 'Administrator' | 'Finance Manager' | 'Security Analyst' | 'Viewer';

export type PermissionAction =
  | 'VIEW_TAB'              // Can access specific visual views
  | 'REGISTER_AGENT'         // Add a brand new AI agent
  | 'TOGGLE_AGENT_STATUS'    // Toggle agent active/inactive state
  | 'ROTATE_KEY'             // Rotate client API Keys/secrets
  | 'DELETE_AGENT'           // Revoke/Delete agent signature
  | 'CREATE_POLICY'          // Construct brand new security policy rulesets
  | 'TOGGLE_POLICY'          // Activate/deactivate policy rulesets
  | 'DELETE_POLICY'          // Delete policy rulesets
  | 'APPROVE_TRANSACTION'    // Sign-off manual dual-signature queue requests
  | 'MODIFY_SETTINGS'        // Update global firewall variables (Observer, Kill Switch)
;

/**
 * Evaluates whether a role is authorized to perform a specific action or view a specific tab.
 * Implements centralized RBAC logic.
 */
export function hasPermission(role: string, action: PermissionAction, targetParam?: string): boolean {
  if (!role) return false;

  // 1. Tab level authorization check
  if (action === 'VIEW_TAB' && targetParam) {
    const allowedTabs = ROLE_PERMISSIONS[role] || [];
    return allowedTabs.includes(targetParam);
  }

  // 2. Action level authorization check
  switch (action) {
    // Modify settings: Administrator ONLY
    case 'MODIFY_SETTINGS':
      return role === 'Administrator';

    // Queue approvals: Administrator and Finance Manager are authorized
    case 'APPROVE_TRANSACTION':
      return role === 'Administrator' || role === 'Finance Manager';

    // Policy & Agent creation, editing, status toggles, deletion, key rotation:
    // Administrator and Security Analyst are authorized
    case 'REGISTER_AGENT':
    case 'TOGGLE_AGENT_STATUS':
    case 'ROTATE_KEY':
    case 'DELETE_AGENT':
    case 'CREATE_POLICY':
    case 'TOGGLE_POLICY':
    case 'DELETE_POLICY':
      return role === 'Administrator' || role === 'Security Analyst';

    default:
      return false;
  }
}
