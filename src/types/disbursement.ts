import type { Timestamp } from 'firebase/firestore';

export type AdvanceType = 'revolving' | 'activity' | 'research_service';
export type FiscalRound = 'round_1' | 'round_2';
export type MeetingScope = 'internal' | 'external' | 'na';
export type ReceiptIssuerType = 'juristic' | 'individual' | 'none';
export type ClaimStatus = 'draft' | 'submitted' | 'verified' | 'recorded' | 'returned';
export type UserRole = 'staff' | 'finance';

export const FIELD_LIMITS = {
  idMax: 128,
  ownerNameMax: 120,
  departmentMax: 120,
  docRefNoMax: 60,
  projectTitleMax: 200,
  rateClauseIdMax: 48,
  commitmentCodeMax: 30,
  categoryLabelMax: 160,
  unitLabelMax: 40,
  sapTCodeMax: 30,
  notesMax: 500,
  financeNoteMax: 500,
  unitCountMax: 100000,
  secondaryCountMax: 10000,
  amountMax: 10000000,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  department: string;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface DisbursementClaim {
  id: string;
  ownerId: string;
  ownerName: string;
  department: string;
  docRefNo: string;
  docDate: string; // YYYY-MM-DD (CE)
  advanceType: AdvanceType;
  projectTitle: string;
  projectEndDate: string; // YYYY-MM-DD or ""
  fiscalYear: number; // Thai Buddhist Era e.g. 2569, 2570
  fiscalRound: FiscalRound;
  expenseMonth: string; // YYYY-MM (CE)
  rateClauseId: string;
  commitmentCode: string;
  categoryLabel: string;
  meetingScope: MeetingScope;
  mealTimeOverlap: boolean;
  unitCount: number;
  unitLabel: string;
  secondaryCount: number;
  requestedAmount: number;
  maxAllowedAmount: number;
  isWithinRateLimit: boolean;
  receiptIssuerType: ReceiptIssuerType;
  docsReceipt: boolean;
  docsIndividualIdCopy: boolean;
  docsInvitationAgenda: boolean;
  docsSignInSheet: boolean;
  submitDate: string; // YYYY-MM-DD or ""
  deadlineDate: string; // YYYY-MM-DD
  isOverdueRound: boolean;
  sapTCode: string;
  status: ClaimStatus;
  notes: string;
  financeNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type DisbursementInput = Omit<DisbursementClaim, 'id' | 'createdAt' | 'updatedAt'>;
