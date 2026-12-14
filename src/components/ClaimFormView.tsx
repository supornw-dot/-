import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Save,
  Send,
} from 'lucide-react';
import {
  ADVANCE_TYPE_LABELS,
  computeDeadlineAndOverdue,
  computeMaxAllowedAmount,
  FACULTY_DEPARTMENTS,
  formatBaht,
  formatThaiDate,
  RATE_CLAUSES,
  RECEIPT_ISSUER_LABELS,
} from '../data/disbursementRates';
import type {
  AdvanceType,
  ClaimStatus,
  DisbursementClaim,
  DisbursementInput,
  ReceiptIssuerType,
} from '../types/disbursement';

interface ClaimFormViewProps {
  uid: string;
  defaultOwnerName: string;
  defaultDepartment: string;
  initialClaim?: DisbursementClaim | null;
  initialRateClauseId?: string | null;
  onCancel: () => void;
  onSave: (input: DisbursementInput, existingId?: string) => Promise<void>;
}

export const ClaimFormView: React.FC<ClaimFormViewProps> = ({
  uid,
  defaultOwnerName,
  defaultDepartment,
  initialClaim,
  initialRateClauseId,
  onCancel,
  onSave,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentYm = todayIso.slice(0, 7);

  const [ownerName, setOwnerName] = useState(initialClaim?.ownerName || defaultOwnerName);
  const [department, setDepartment] = useState(initialClaim?.department || defaultDepartment);
  const [docRefNo, setDocRefNo] = useState(initialClaim?.docRefNo || 'อว 64.10/');
  const [docDate, setDocDate] = useState(initialClaim?.docDate || todayIso);
  const [advanceType, setAdvanceType] = useState<AdvanceType>(
    initialClaim?.advanceType || 'revolving',
  );
  const [projectTitle, setProjectTitle] = useState(initialClaim?.projectTitle || '');
  const [projectEndDate, setProjectEndDate] = useState(initialClaim?.projectEndDate || '');
  const [expenseMonth, setExpenseMonth] = useState(initialClaim?.expenseMonth || currentYm);
  const [submitDate, setSubmitDate] = useState(initialClaim?.submitDate || todayIso);

  const [rateClauseId, setRateClauseId] = useState(
    initialClaim?.rateClauseId || initialRateClauseId || RATE_CLAUSES[0].id,
  );
  const [unitCount, setUnitCount] = useState<number>(initialClaim?.unitCount ?? 10);
  const [secondaryCount, setSecondaryCount] = useState<number>(
    initialClaim?.secondaryCount ?? 1,
  );
  const [requestedAmount, setRequestedAmount] = useState<number>(
    initialClaim?.requestedAmount ?? 1000,
  );
  const [mealTimeOverlap, setMealTimeOverlap] = useState<boolean>(
    initialClaim?.mealTimeOverlap ?? false,
  );

  const [receiptIssuerType, setReceiptIssuerType] = useState<ReceiptIssuerType>(
    initialClaim?.receiptIssuerType || 'juristic',
  );
  const [docsReceipt, setDocsReceipt] = useState<boolean>(initialClaim?.docsReceipt ?? true);
  const [docsIndividualIdCopy, setDocsIndividualIdCopy] = useState<boolean>(
    initialClaim?.docsIndividualIdCopy ?? false,
  );
  const [docsInvitationAgenda, setDocsInvitationAgenda] = useState<boolean>(
    initialClaim?.docsInvitationAgenda ?? true,
  );
  const [docsSignInSheet, setDocsSignInSheet] = useState<boolean>(
    initialClaim?.docsSignInSheet ?? true,
  );
  const [notes, setNotes] = useState(initialClaim?.notes || '');

  const [savingMode, setSavingMode] = useState<'draft' | 'submitted' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialRateClauseId && !initialClaim) {
      setRateClauseId(initialRateClauseId);
    }
  }, [initialRateClauseId, initialClaim]);

  const selectedClause = useMemo(
    () => RATE_CLAUSES.find((r) => r.id === rateClauseId) || RATE_CLAUSES[0],
    [rateClauseId],
  );

  const maxAllowedAmount = useMemo(
    () => computeMaxAllowedAmount(selectedClause, unitCount, secondaryCount),
    [selectedClause, unitCount, secondaryCount],
  );

  const isWithinRateLimit = requestedAmount <= maxAllowedAmount;

  const timelineMeta = useMemo(
    () => computeDeadlineAndOverdue(advanceType, expenseMonth, projectEndDate, submitDate),
    [advanceType, expenseMonth, projectEndDate, submitDate],
  );

  const groupedClauses = useMemo(() => {
    const groups = new Map<string, typeof RATE_CLAUSES>();
    for (const item of RATE_CLAUSES) {
      const list = groups.get(item.sectionGroup) || [];
      list.push(item);
      groups.set(item.sectionGroup, list);
    }
    return Array.from(groups.entries());
  }, []);

  const missingChecklistWarnings = useMemo(() => {
    const warnings: string[] = [];
    if (!docsReceipt) {
      warnings.push('ยังไม่ได้เช็กใบเสร็จรับเงิน / ใบสำคัญรับเงิน');
    }
    if (receiptIssuerType === 'individual' && !docsIndividualIdCopy) {
      warnings.push(
        'ใบเสร็จออกโดยบุคคลธรรมดา ต้องแนบสำเนาบัตรประชาชนพร้อมลงนามรับรองสำเนาด้วย',
      );
    }
    if (selectedClause.requiresMeetingDocs) {
      if (!docsInvitationAgenda) {
        warnings.push('หมวดค่าอาหาร/เบี้ยประชุม ต้องแนบหนังสือเชิญประชุมหรือวาระการประชุม');
      }
      if (!docsSignInSheet) {
        warnings.push('หมวดค่าอาหาร/เบี้ยประชุม ต้องแนบใบเซ็นชื่อผู้เข้าร่วมประชุม');
      }
    }
    if (selectedClause.requiresMealOverlap && !mealTimeOverlap) {
      warnings.push(
        'ค่าอาหารมื้อหลัก (เช่น อาหารกลางวัน) เบิกได้เฉพาะประชุมที่มีเวลาคาบเกี่ยวมื้ออาหาร (เช่น 09.00–16.00 น.)',
      );
    }
    if (!isWithinRateLimit) {
      warnings.push(
        `ยอดขอเบิก ${formatBaht(requestedAmount)} บาท เกินเพดานสูงสุดตามระเบียบ (${formatBaht(maxAllowedAmount)} บาท)`,
      );
    }
    return warnings;
  }, [
    docsReceipt,
    receiptIssuerType,
    docsIndividualIdCopy,
    selectedClause,
    docsInvitationAgenda,
    docsSignInSheet,
    mealTimeOverlap,
    isWithinRateLimit,
    requestedAmount,
    maxAllowedAmount,
  ]);

  const handleSubmitForm = async (targetStatus: ClaimStatus) => {
    setFormError(null);
    if (!projectTitle.trim()) {
      setFormError('กรุณาระบุชื่อโครงการ กิจกรรม หรือรายการประชุม');
      return;
    }
    if (requestedAmount <= 0) {
      setFormError('กรุณาระบุยอดเงินขอเบิกมากกว่า 0 บาท');
      return;
    }
    if (targetStatus === 'submitted' && receiptIssuerType === 'individual' && !docsIndividualIdCopy) {
      setFormError(
        'ไม่สามารถส่งเบิกได้: กรณีใบเสร็จออกโดยบุคคลธรรมดา ต้องแนบสำเนาบัตรประชาชนด้วย (ตามหมายเหตุประกาศคณะฯ)',
      );
      return;
    }
    if (targetStatus === 'submitted' && selectedClause.requiresMealOverlap && !mealTimeOverlap) {
      setFormError(
        'ไม่สามารถส่งเบิกได้: ค่าอาหาร&เครื่องดื่ม (มื้อหลัก) ต้องเป็นการประชุมที่มีระยะเวลาคาบเกี่ยวมื้ออาหาร (เช่น 09.00–16.00 น.)',
      );
      return;
    }

    setSavingMode(targetStatus === 'submitted' ? 'submitted' : 'draft');
    try {
      const payload: DisbursementInput = {
        ownerId: uid,
        ownerName: ownerName.trim() || defaultOwnerName,
        department,
        docRefNo: docRefNo.trim(),
        docDate,
        advanceType,
        projectTitle: projectTitle.trim(),
        projectEndDate: projectEndDate.trim(),
        fiscalYear: timelineMeta.fiscalYear,
        fiscalRound: timelineMeta.fiscalRound,
        expenseMonth,
        rateClauseId: selectedClause.id,
        commitmentCode: selectedClause.commitmentCode,
        categoryLabel: selectedClause.title,
        meetingScope: selectedClause.meetingScope,
        mealTimeOverlap,
        unitCount,
        unitLabel: selectedClause.unitLabel,
        secondaryCount: selectedClause.rateMode === 'cap_two_dim' ? secondaryCount : 1,
        requestedAmount,
        maxAllowedAmount,
        isWithinRateLimit,
        receiptIssuerType,
        docsReceipt,
        docsIndividualIdCopy,
        docsInvitationAgenda,
        docsSignInSheet,
        submitDate: targetStatus === 'submitted' ? submitDate || todayIso : submitDate,
        deadlineDate: timelineMeta.deadlineDate,
        isOverdueRound: timelineMeta.isOverdueRound,
        sapTCode: initialClaim?.sapTCode || '',
        status: targetStatus,
        notes: notes.trim(),
        financeNote: initialClaim?.financeNote || '',
      };
      await onSave(payload, initialClaim?.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSavingMode(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            aria-label="ย้อนกลับ"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {initialClaim ? 'แก้ไขรายการเบิกจ่าย' : 'บันทึกรายการเบิกจ่ายใหม่'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              ตรวจสอบอัตราตามประกาศ 2563 · อว 64.10/ยต.024 · เอกสารประกอบ และเส้นตาย Timeline อัตโนมัติ
            </p>
          </div>
        </div>
      </div>

      {initialClaim?.status === 'returned' && initialClaim.financeNote && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
          <div className="font-semibold mb-1">ความเห็นจากงานการเงิน (ส่งกลับแก้ไข):</div>
          <div>{initialClaim.financeNote}</div>
        </div>
      )}

      {formError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <span>{formError}</span>
        </div>
      )}

      {/* Section 1: ข้อมูลเอกสารและ Timeline */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            01. ข้อมูลโครงการ ประเภทการรองจ่าย และ Timeline การส่งเบิก
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ระบุเลขที่เอกสารอ้างอิง อว. และเดือนที่เกิดค่าใช้จ่ายเพื่อคำนวณรอบงบประมาณและเส้นตายส่งเบิก
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ชื่อกิจกรรม / โครงการ / การประชุม *
            </label>
            <input
              type="text"
              maxLength={200}
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="เช่น ประชุมคณะกรรมการประจำคณะ หรือ โครงการอบรมสื่อดิจิทัล"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ผู้รับผิดชอบ / ผู้ขอเบิกจ่าย
            </label>
            <input
              type="text"
              maxLength={120}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ภาควิชา / หน่วยงาน / หลักสูตร
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            >
              {FACULTY_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              อ้างอิงเอกสารเลขที่ (อว.)
            </label>
            <input
              type="text"
              maxLength={60}
              value={docRefNo}
              onChange={(e) => setDocRefNo(e.target.value)}
              placeholder="เช่น อว 64.10/ยต.024"
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              วันที่เอกสาร / วันที่เกิดค่าใช้จ่าย
            </label>
            <input
              type="date"
              value={docDate}
              onChange={(e) => {
                setDocDate(e.target.value);
                if (e.target.value.length === 10) {
                  setExpenseMonth(e.target.value.slice(0, 7));
                }
              }}
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ประเภทการรองจ่าย (ตาม Timeline คณะฯ)
            </label>
            <select
              value={advanceType}
              onChange={(e) => setAdvanceType(e.target.value as AdvanceType)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            >
              {Object.entries(ADVANCE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              {ADVANCE_TYPE_LABELS[advanceType].ruleSummary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                เดือนค่าใช้จ่าย (ค.ศ.)
              </label>
              <input
                type="month"
                value={expenseMonth}
                onChange={(e) => setExpenseMonth(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                วันสิ้นสุดโครงการ (ถ้ามี)
              </label>
              <input
                type="date"
                value={projectEndDate}
                onChange={(e) => setProjectEndDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              วันที่ส่งเบิก / คาดว่าจะส่งงานการเงิน
            </label>
            <input
              type="date"
              value={submitDate}
              onChange={(e) => setSubmitDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 flex flex-col justify-center">
            <div className="text-xs text-slate-500">
              ปีงบประมาณ พ.ศ.{' '}
              <span className="font-mono-num font-semibold text-slate-900">
                {timelineMeta.fiscalYear}
              </span>{' '}
              · {timelineMeta.fiscalRound === 'round_1' ? 'รอบที่ 1 (1 ต.ค.–31 มี.ค.)' : 'รอบที่ 2 (1 เม.ย.–30 ก.ย.)'}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              กำหนดส่งภายใน: {formatThaiDate(timelineMeta.deadlineDate)}
            </div>
            {timelineMeta.isOverdueRound ? (
              <div className="mt-1 text-xs font-medium text-red-700">
                เกินกำหนดรอบ ({formatThaiDate(timelineMeta.roundCutoffDate)}) — ต้องเสนอผู้มีอำนาจและรายงานต่อรองอธิการบดี
              </div>
            ) : (
              <div className="mt-1 text-xs text-emerald-700">
                อยู่ในกำหนดรอบ (ตัดรอบ {formatThaiDate(timelineMeta.roundCutoffDate)})
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: หมวดหมู่และคำนวณเพดานอัตราเบิกจ่าย */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            02. หมวดหมู่ค่าใช้จ่ายและการตรวจสอบเพดานอัตราเบิกจ่าย
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            คำนวณเพดานสูงสุดตามประกาศคณะนิเทศศาสตร์ พ.ศ. 2563 และแนวปฏิบัติ อว 64.10/ยต.024
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              เลือกรายการตามประกาศ / รหัสภาระผูกพัน *
            </label>
            <select
              value={rateClauseId}
              onChange={(e) => {
                const nextId = e.target.value;
                setRateClauseId(nextId);
                const nextClause = RATE_CLAUSES.find((r) => r.id === nextId);
                if (nextClause) {
                  setRequestedAmount(
                    computeMaxAllowedAmount(nextClause, unitCount, secondaryCount),
                  );
                }
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            >
              {groupedClauses.map(([group, items]) => (
                <optgroup key={group} label={group}>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.clauseRef}] {item.title} — {formatBaht(item.ratePerUnit)} บ./
                      {item.unitLabel}
                      {item.secondaryUnitLabel ? `/${item.secondaryUnitLabel}` : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-slate-900">{selectedClause.clauseRef}</span>
              <span>·</span>
              <span>
                รหัสภาระผูกพัน:{' '}
                <span className="font-mono-num font-semibold text-slate-900">
                  {selectedClause.commitmentCode}
                </span>
              </span>
              <span>·</span>
              <span>
                อัตราเกณฑ์:{' '}
                <span className="font-mono-num font-semibold text-slate-900">
                  {formatBaht(selectedClause.ratePerUnit)} บาท/{selectedClause.unitLabel}
                  {selectedClause.secondaryUnitLabel ? `/${selectedClause.secondaryUnitLabel}` : ''}
                </span>
              </span>
            </div>
            <p className="text-slate-600">{selectedClause.description}</p>
            {selectedClause.specialNote && (
              <p className="text-rose-800 font-medium flex items-center gap-1.5 pt-0.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                {selectedClause.specialNote}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              จำนวน ({selectedClause.unitLabel})
            </label>
            <input
              type="number"
              min={0}
              step="1"
              value={unitCount}
              onChange={(e) => setUnitCount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          {selectedClause.rateMode === 'cap_two_dim' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                จำนวน ({selectedClause.secondaryUnitLabel})
              </label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={secondaryCount}
                onChange={(e) => setSecondaryCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <div className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                เพดานคำนวณอัตโนมัติ:{' '}
                <span className="font-mono-num font-semibold text-slate-900">
                  {formatBaht(maxAllowedAmount)} บาท
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ยอดเงินที่ขอเบิกจ่ายจริง (บาท) *
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={requestedAmount}
              onChange={(e) => setRequestedAmount(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 text-sm font-mono-num font-semibold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <div className="flex items-end">
            <div
              className={`w-full px-4 py-2.5 rounded-lg border text-sm flex items-center justify-between gap-2 ${
                isWithinRateLimit
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span className="text-xs font-medium">
                {isWithinRateLimit ? 'ผ่านเกณฑ์อัตราเบิกจ่าย' : 'เกินเพดานอัตราที่กำหนด'}
              </span>
              <span className="font-mono-num text-xs font-semibold">
                เพดาน {formatBaht(maxAllowedAmount)} ฿
              </span>
            </div>
          </div>

          {selectedClause.requiresMealOverlap && (
            <div className="md:col-span-2 p-4 rounded-lg bg-amber-50 border border-amber-200">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mealTimeOverlap}
                  onChange={(e) => setMealTimeOverlap(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
                />
                <div className="text-xs text-amber-950 space-y-0.5">
                  <div className="font-semibold">
                    ยืนยันการประชุมมีระยะเวลาคาบเกี่ยวมื้ออาหาร (ตาม อว 64.10/ยต.024)
                  </div>
                  <div className="text-amber-900/90">
                    การเบิกค่าอาหาร&เครื่องดื่ม (อาหารมื้อหลัก เช่น อาหารกลางวัน) กระทำได้เฉพาะประชุมทั้งช่วงเช้าและช่วงบ่าย เช่น 09.00–16.00 น.
                  </div>
                </div>
              </label>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: เอกสารหลักฐานประกอบการเบิกจ่าย */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            03. ตรวจสอบหลักฐานประกอบการเบิกจ่าย
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ตรวจสอบความครบถ้วนก่อนส่งงานการเงินเพื่อลดการส่งกลับแก้ไข (วันที่ 10 ก่อนปิดงวดวันที่ 15)
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ลักษณะผู้ออกใบเสร็จรับเงิน / หลักฐานการจ่าย
            </label>
            <select
              value={receiptIssuerType}
              onChange={(e) => setReceiptIssuerType(e.target.value as ReceiptIssuerType)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            >
              {Object.entries(RECEIPT_ISSUER_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={docsReceipt}
                onChange={(e) => setDocsReceipt(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
              />
              <div className="text-xs">
                <div className="font-semibold text-slate-900">ใบเสร็จรับเงิน / ใบสำคัญรับเงิน</div>
                <div className="text-slate-500 mt-0.5">ระบุรายละเอียดรายการและจำนวนเงินถูกต้อง</div>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer ${
                receiptIssuerType === 'individual' && !docsIndividualIdCopy
                  ? 'border-red-300 bg-red-50/50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={docsIndividualIdCopy}
                onChange={(e) => setDocsIndividualIdCopy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
              />
              <div className="text-xs">
                <div className="font-semibold text-slate-900">
                  สำเนาบัตรประชาชน (กรณีบุคคลธรรมดา)
                </div>
                <div className="text-slate-500 mt-0.5">
                  ตามหมายเหตุประกาศ: ออกใบเสร็จโดยบุคคลธรรมดาได้ แต่ต้องแนบสำเนาบัตรประชาชน
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={docsInvitationAgenda}
                onChange={(e) => setDocsInvitationAgenda(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
              />
              <div className="text-xs">
                <div className="font-semibold text-slate-900">
                  หนังสือเชิญประชุม / วาระการประชุม / คำสั่งแต่งตั้ง
                </div>
                <div className="text-slate-500 mt-0.5">
                  จำเป็นสำหรับค่าอาหารว่าง ค่าอาหารประชุม และเบี้ยประชุม
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={docsSignInSheet}
                onChange={(e) => setDocsSignInSheet(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
              />
              <div className="text-xs">
                <div className="font-semibold text-slate-900">
                  ใบเซ็นชื่อผู้เข้าร่วมประชุม / หลักฐานปฏิบัติงาน
                </div>
                <div className="text-slate-500 mt-0.5">
                  ยืนยันจำนวนผู้เข้าร่วมจริงตามยอดเบิกจ่าย
                </div>
              </div>
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              หมายเหตุเพิ่มเติม (เช่น เหตุผลกรณีส่งเบิกเกินกำหนดรอบ หรือรายละเอียดโครงการ)
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ระบุรายละเอียดเพิ่มเติมเพื่อประกอบการตรวจเอกสารของงานการเงิน..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>
        </div>

        {missingChecklistWarnings.length > 0 ? (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-1">
            <div className="text-xs font-semibold text-amber-900">
              ข้อควรตรวจสอบก่อนส่งเบิก ({missingChecklistWarnings.length} รายการ):
            </div>
            <ul className="text-xs text-amber-900/90 space-y-0.5">
              {missingChecklistWarnings.map((w, idx) => (
                <li key={idx}>• {w}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>เอกสารประกอบและเกณฑ์อัตราเบิกจ่ายครบถ้วนพร้อมส่งงานการเงินของส่วนงาน</span>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          disabled={savingMode !== null}
          onClick={() => handleSubmitForm('draft')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {savingMode === 'draft' ? 'กำลังบันทึกร่าง...' : 'บันทึกเป็นฉบับร่าง'}
        </button>
        <button
          type="button"
          disabled={savingMode !== null}
          onClick={() => handleSubmitForm('submitted')}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 rounded-lg shadow-xs transition-all whitespace-nowrap disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          {savingMode === 'submitted' ? 'กำลังส่งเบิก...' : 'บันทึกและส่งเบิกงานการเงิน'}
        </button>
      </div>
    </div>
  );
};
