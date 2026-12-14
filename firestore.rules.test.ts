/**
 * Phase 0: Payload-First Security TDD Specification for Faculty Disbursement Rules
 * Covers the "Dirty Dozen" adversarial payloads verified against DRAFT_firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Claim Create',
    path: '/disbursements/claim_001',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'claim_001', ownerId: 'victim_uid', status: 'draft' }
  },
  {
    id: 2,
    name: 'Self-Assigned Finance Role on User Create',
    path: '/users/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker_uid', role: 'finance', email: 'attacker@example.com' }
  },
  {
    id: 3,
    name: 'Privilege Escalation on User Update',
    path: '/users/attacker_uid',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'finance' }
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Claim Create',
    path: '/disbursements/claim_002',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'claim_002', ownerId: 'attacker_uid', isApprovedByDean: true }
  },
  {
    id: 5,
    name: 'Shadow Update Injection on Claim Update',
    path: '/disbursements/claim_003',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { notes: 'ok', ghostField: 123 }
  },
  {
    id: 6,
    name: 'Unverified Email Admin Spoofing',
    path: '/disbursements/claim_004',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payload: { authEmail: 'suporn.w@chula.ac.th', email_verified: false }
  },
  {
    id: 7,
    name: 'PII Blanket Read on Another User Profile',
    path: '/users/other_uid',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payload: { requesterUid: 'attacker_uid' }
  },
  {
    id: 8,
    name: 'Unscoped List Query on Disbursements',
    path: '/disbursements',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { queryWithoutOwnerFilter: true }
  },
  {
    id: 9,
    name: 'ID Poisoning (Oversized / Invalid Characters)',
    path: '/disbursements/bad$id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'bad$id' }
  },
  {
    id: 10,
    name: 'Value Poisoning on Requested Amount & Notes',
    path: '/disbursements/claim_005',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { requestedAmount: -500, notes: 'x'.repeat(501) }
  },
  {
    id: 11,
    name: 'Terminal State Tampering on Recorded Claim',
    path: '/disbursements/claim_recorded',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { existingStatus: 'recorded', requestedAmount: 99999 }
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery on Create',
    path: '/disbursements/claim_006',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '1999-01-01T00:00:00Z' }
  }
];
