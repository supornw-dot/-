import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  type ClaimStatus,
  type DisbursementClaim,
  type DisbursementInput,
  FIELD_LIMITS,
  type UserProfile,
} from '../types/disbursement';

export const ADMIN_EMAIL = 'suporn.w@chula.ac.th';

function clampString(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function clampNumber(val: number, maxVal: number): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, maxVal);
}

export function sanitizeDisbursementPayload(input: DisbursementInput): DisbursementInput {
  return {
    ownerId: clampString(input.ownerId, FIELD_LIMITS.idMax),
    ownerName: clampString(input.ownerName, FIELD_LIMITS.ownerNameMax) || 'ผู้ใช้งาน',
    department: clampString(input.department, FIELD_LIMITS.departmentMax) || 'คณะนิเทศศาสตร์',
    docRefNo: clampString(input.docRefNo, FIELD_LIMITS.docRefNoMax),
    docDate: /^\d{4}-\d{2}-\d{2}$/.test(input.docDate) ? input.docDate : '2026-10-01',
    advanceType: input.advanceType,
    projectTitle: clampString(input.projectTitle, FIELD_LIMITS.projectTitleMax) || 'รายการเบิกจ่าย',
    projectEndDate: /^\d{4}-\d{2}-\d{2}$/.test(input.projectEndDate) ? input.projectEndDate : '',
    fiscalYear: Math.min(2650, Math.max(2560, Math.round(Number(input.fiscalYear) || 2570))),
    fiscalRound: input.fiscalRound,
    expenseMonth: /^\d{4}-\d{2}$/.test(input.expenseMonth) ? input.expenseMonth : '2026-10',
    rateClauseId: clampString(input.rateClauseId, FIELD_LIMITS.rateClauseIdMax),
    commitmentCode: clampString(input.commitmentCode, FIELD_LIMITS.commitmentCodeMax) || '-',
    categoryLabel: clampString(input.categoryLabel, FIELD_LIMITS.categoryLabelMax),
    meetingScope: input.meetingScope,
    mealTimeOverlap: Boolean(input.mealTimeOverlap),
    unitCount: clampNumber(input.unitCount, FIELD_LIMITS.unitCountMax),
    unitLabel: clampString(input.unitLabel, FIELD_LIMITS.unitLabelMax) || 'หน่วย',
    secondaryCount: clampNumber(input.secondaryCount, FIELD_LIMITS.secondaryCountMax),
    requestedAmount: clampNumber(input.requestedAmount, FIELD_LIMITS.amountMax),
    maxAllowedAmount: clampNumber(input.maxAllowedAmount, FIELD_LIMITS.amountMax),
    isWithinRateLimit: Boolean(input.isWithinRateLimit),
    receiptIssuerType: input.receiptIssuerType,
    docsReceipt: Boolean(input.docsReceipt),
    docsIndividualIdCopy: Boolean(input.docsIndividualIdCopy),
    docsInvitationAgenda: Boolean(input.docsInvitationAgenda),
    docsSignInSheet: Boolean(input.docsSignInSheet),
    submitDate: /^\d{4}-\d{2}-\d{2}$/.test(input.submitDate) ? input.submitDate : '',
    deadlineDate: /^\d{4}-\d{2}-\d{2}$/.test(input.deadlineDate) ? input.deadlineDate : '2026-11-07',
    isOverdueRound: Boolean(input.isOverdueRound),
    sapTCode: clampString(input.sapTCode, FIELD_LIMITS.sapTCodeMax),
    status: input.status,
    notes: clampString(input.notes, FIELD_LIMITS.notesMax),
    financeNote: clampString(input.financeNote, FIELD_LIMITS.financeNoteMax),
  };
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  department = 'คณะนิเทศศาสตร์',
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const isAdminEmail = email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const profileData = {
    uid,
    displayName: clampString(displayName, FIELD_LIMITS.ownerNameMax) || email || uid,
    email: clampString(email, 160),
    department: clampString(department, FIELD_LIMITS.departmentMax),
    role: isAdminEmail ? 'finance' : 'staff',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, profileData);
    const created = await getDoc(userRef);
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserDepartment(uid: string, displayName: string, email: string, department: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(displayName, FIELD_LIMITS.ownerNameMax) || email,
      email: clampString(email, 160),
      department: clampString(department, FIELD_LIMITS.departmentMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkIsAdmin(uid: string, email: string | null | undefined): Promise<boolean> {
  if (email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchDisbursements(uid: string, isFinanceAdmin: boolean): Promise<DisbursementClaim[]> {
  const path = 'disbursements';
  try {
    const colRef = collection(db, path);
    const q = isFinanceAdmin
      ? query(colRef, orderBy('updatedAt', 'desc'), limit(100))
      : query(colRef, where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as DisbursementClaim);
    list.sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDisbursement(input: DisbursementInput): Promise<string> {
  const colRef = collection(db, 'disbursements');
  const newDocRef = doc(colRef);
  const sanitized = sanitizeDisbursementPayload({
    ...input,
    sapTCode: '',
    financeNote: '',
  });
  const path = `disbursements/${newDocRef.id}`;
  try {
    await setDoc(newDocRef, {
      ...sanitized,
      id: newDocRef.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDisbursementByOwner(id: string, input: DisbursementInput): Promise<void> {
  const path = `disbursements/${id}`;
  const sanitized = sanitizeDisbursementPayload(input);
  try {
    await updateDoc(doc(db, 'disbursements', id), {
      ownerName: sanitized.ownerName,
      department: sanitized.department,
      docRefNo: sanitized.docRefNo,
      docDate: sanitized.docDate,
      advanceType: sanitized.advanceType,
      projectTitle: sanitized.projectTitle,
      projectEndDate: sanitized.projectEndDate,
      fiscalYear: sanitized.fiscalYear,
      fiscalRound: sanitized.fiscalRound,
      expenseMonth: sanitized.expenseMonth,
      rateClauseId: sanitized.rateClauseId,
      commitmentCode: sanitized.commitmentCode,
      categoryLabel: sanitized.categoryLabel,
      meetingScope: sanitized.meetingScope,
      mealTimeOverlap: sanitized.mealTimeOverlap,
      unitCount: sanitized.unitCount,
      unitLabel: sanitized.unitLabel,
      secondaryCount: sanitized.secondaryCount,
      requestedAmount: sanitized.requestedAmount,
      maxAllowedAmount: sanitized.maxAllowedAmount,
      isWithinRateLimit: sanitized.isWithinRateLimit,
      receiptIssuerType: sanitized.receiptIssuerType,
      docsReceipt: sanitized.docsReceipt,
      docsIndividualIdCopy: sanitized.docsIndividualIdCopy,
      docsInvitationAgenda: sanitized.docsInvitationAgenda,
      docsSignInSheet: sanitized.docsSignInSheet,
      submitDate: sanitized.submitDate,
      deadlineDate: sanitized.deadlineDate,
      isOverdueRound: sanitized.isOverdueRound,
      status: sanitized.status,
      notes: sanitized.notes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewDisbursementByAdmin(
  id: string,
  payload: {
    status: ClaimStatus;
    sapTCode: string;
    financeNote: string;
    submitDate: string;
    isOverdueRound: boolean;
  },
): Promise<void> {
  const path = `disbursements/${id}`;
  try {
    await updateDoc(doc(db, 'disbursements', id), {
      status: payload.status,
      sapTCode: clampString(payload.sapTCode, FIELD_LIMITS.sapTCodeMax),
      financeNote: clampString(payload.financeNote, FIELD_LIMITS.financeNoteMax),
      submitDate: /^\d{4}-\d{2}-\d{2}$/.test(payload.submitDate) ? payload.submitDate : '',
      isOverdueRound: Boolean(payload.isOverdueRound),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDisbursement(id: string): Promise<void> {
  const path = `disbursements/${id}`;
  try {
    await deleteDoc(doc(db, 'disbursements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleClaims(uid: string, ownerName: string, department: string): Promise<void> {
  const path = 'disbursements';
  try {
    const batch = writeBatch(db);
    const samples: DisbursementInput[] = [
      {
        ownerId: uid,
        ownerName,
        department,
        docRefNo: 'อว 64.10/ยต.024',
        docDate: '2026-10-18',
        advanceType: 'revolving',
        projectTitle: 'ประชุมคณะกรรมการยุทธศาสตร์และติดตามคุณภาพการศึกษา (ภายในคณะ)',
        projectEndDate: '',
        fiscalYear: 2570,
        fiscalRound: 'round_1',
        expenseMonth: '2026-10',
        rateClauseId: 'memo_internal_snack',
        commitmentCode: '5032010312',
        categoryLabel: 'คชจ.อาหารว่างราชการ (ประชุมภายในคณะ)',
        meetingScope: 'internal',
        mealTimeOverlap: false,
        unitCount: 18,
        unitLabel: 'คน',
        secondaryCount: 1,
        requestedAmount: 1710,
        maxAllowedAmount: 1800,
        isWithinRateLimit: true,
        receiptIssuerType: 'juristic',
        docsReceipt: true,
        docsIndividualIdCopy: false,
        docsInvitationAgenda: true,
        docsSignInSheet: true,
        submitDate: '2026-11-04',
        deadlineDate: '2026-11-07',
        isOverdueRound: false,
        sapTCode: '',
        status: 'submitted',
        notes: 'แนบใบเสร็จรับเงิน หนังสือเชิญประชุม และใบเซ็นชื่อผู้เข้าร่วมครบ 18 คน',
        financeNote: '',
      },
      {
        ownerId: uid,
        ownerName,
        department,
        docRefNo: 'อว 64.10/ว.118',
        docDate: '2026-11-12',
        advanceType: 'activity',
        projectTitle: 'สัมมนาความร่วมมือสื่อสารมวลชนกับภาคีเครือข่ายภายนอก (09.00-16.00 น.)',
        projectEndDate: '2026-11-12',
        fiscalYear: 2570,
        fiscalRound: 'round_1',
        expenseMonth: '2026-11',
        rateClauseId: 'memo_external_meal',
        commitmentCode: '5032999901',
        categoryLabel: 'ค่าอาหาร&เครื่องดื่ม (ประชุมกับภายนอกคณะ)',
        meetingScope: 'external',
        mealTimeOverlap: true,
        unitCount: 25,
        unitLabel: 'คน',
        secondaryCount: 1,
        requestedAmount: 6000,
        maxAllowedAmount: 6250,
        isWithinRateLimit: true,
        receiptIssuerType: 'individual',
        docsReceipt: true,
        docsIndividualIdCopy: true,
        docsInvitationAgenda: true,
        docsSignInSheet: true,
        submitDate: '2026-12-03',
        deadlineDate: '2026-12-07',
        isOverdueRound: false,
        sapTCode: '',
        status: 'submitted',
        notes: 'ร้านอาหารบุคคลธรรมดา แนบสำเนาบัตรประชาชนพร้อมรับรองสำเนาถูกต้องแล้ว',
        financeNote: '',
      },
      {
        ownerId: uid,
        ownerName,
        department,
        docRefNo: 'อว 64.10/วจ.042',
        docDate: '2026-08-20',
        advanceType: 'research_service',
        projectTitle: 'โครงการวิจัยและบริการวิชาการ: ค่าตอบแทนวิทยากรผู้ทรงคุณวุฒิภายนอก',
        projectEndDate: '2026-09-15',
        fiscalYear: 2569,
        fiscalRound: 'round_2',
        expenseMonth: '2026-08',
        rateClauseId: 'c_30_1_a',
        commitmentCode: 'ประกาศ2563-30',
        categoryLabel: 'ค่าวิทยากร / ผู้บรรยาย / ผู้อภิปราย (บุคคลภายนอก)',
        meetingScope: 'external',
        mealTimeOverlap: false,
        unitCount: 2,
        unitLabel: 'คน',
        secondaryCount: 3,
        requestedAmount: 18000,
        maxAllowedAmount: 18000,
        isWithinRateLimit: true,
        receiptIssuerType: 'none',
        docsReceipt: true,
        docsIndividualIdCopy: true,
        docsInvitationAgenda: true,
        docsSignInSheet: true,
        submitDate: '2026-10-12',
        deadlineDate: '2026-10-30',
        isOverdueRound: true,
        sapTCode: '',
        status: 'submitted',
        notes: 'ส่งหลังวันที่ 7 ตุลาคม ต้องเสนอผู้มีอำนาจและรายงานรองอธิการบดีทราบ (งวดปิดโครงการภายใน 45 วัน)',
        financeNote: '',
      },
      {
        ownerId: uid,
        ownerName,
        department,
        docRefNo: 'อว 64.10/กส.009',
        docDate: '2026-11-22',
        advanceType: 'activity',
        projectTitle: 'ค่าจ้างนิสิตช่วยงาน ป.ตรี นิทรรศการนิเทศจุฬาฯ ประจำปี',
        projectEndDate: '2026-11-24',
        fiscalYear: 2570,
        fiscalRound: 'round_1',
        expenseMonth: '2026-11',
        rateClauseId: 'c_27_1',
        commitmentCode: 'ประกาศ2563-27',
        categoryLabel: 'ค่าจ้างนิสิตช่วยงาน ป.ตรี (ไม่เกิน 7 ชม./วัน)',
        meetingScope: 'na',
        mealTimeOverlap: false,
        unitCount: 6,
        unitLabel: 'คน',
        secondaryCount: 7,
        requestedAmount: 4200,
        maxAllowedAmount: 4200,
        isWithinRateLimit: true,
        receiptIssuerType: 'none',
        docsReceipt: true,
        docsIndividualIdCopy: false,
        docsInvitationAgenda: false,
        docsSignInSheet: true,
        submitDate: '',
        deadlineDate: '2026-12-07',
        isOverdueRound: false,
        sapTCode: '',
        status: 'draft',
        notes: 'นิสิต 6 คน ปฏิบัติงานวันละ 7 ชั่วโมงเต็ม (ไม่นับเศษชั่วโมง)',
        financeNote: '',
      },
    ];

    for (const item of samples) {
      const ref = doc(collection(db, path));
      batch.set(ref, {
        ...sanitizeDisbursementPayload(item),
        id: ref.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
