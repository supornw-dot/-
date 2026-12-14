import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileSpreadsheet,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADVANCE_TYPE_LABELS,
  formatBaht,
  formatThaiDate,
  formatThaiMonth,
  RECEIPT_ISSUER_LABELS,
  STATUS_LABELS,
} from '../data/disbursementRates';
import type { AdvanceType, ClaimStatus, DisbursementClaim, FiscalRound } from '../types/disbursement';

interface DisbursementLedgerViewProps {
  claims: DisbursementClaim[];
  loading: boolean;
  isFinanceAdmin: boolean;
  currentUid: string;
  onEditClaim: (claim: DisbursementClaim) => void;
  onDeleteClaim: (id: string) => Promise<void>;
  onAdminReview: (
    id: string,
    payload: {
      status: ClaimStatus;
      sapTCode: string;
      financeNote: string;
      submitDate: string;
      isOverdueRound: boolean;
    },
  ) => Promise<void>;
  onNewClaim: () => void;
  initialSelectedClaimId?: string | null;
  onClearInitialSelectedClaim?: () => void;
}

export const DisbursementLedgerView: React.FC<DisbursementLedgerViewProps> = ({
  claims,
  loading,
  isFinanceAdmin,
  currentUid,
  onEditClaim,
  onDeleteClaim,
  onAdminReview,
  onNewClaim,
  initialSelectedClaimId,
  onClearInitialSelectedClaim,
}) => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClaimStatus>('all');
  const [advanceFilter, setAdvanceFilter] = useState<'all' | AdvanceType>('all');
  const [roundFilter, setRoundFilter] = useState<'all' | FiscalRound>('all');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const [selectedClaim, setSelectedClaim] = useState<DisbursementClaim | null>(null);
  const [reviewSapCode, setReviewSapCode] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialSelectedClaimId && claims.length > 0) {
      const target = claims.find((c) => c.id === initialSelectedClaimId);
      if (target) {
        setSelectedClaim(target);
        setReviewSapCode(target.sapTCode || (target.isOverdueRound ? 'FAGLL03' : ''));
        setReviewNote(target.financeNote || '');
      }
      onClearInitialSelectedClaim?.();
    }
  }, [initialSelectedClaimId, claims, onClearInitialSelectedClaim]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return claims.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (advanceFilter !== 'all' && c.advanceType !== advanceFilter) return false;
      if (roundFilter !== 'all' && c.fiscalRound !== roundFilter) return false;
      if (overdueOnly && !c.isOverdueRound) return false;
      if (!q) return true;
      return (
        c.projectTitle.toLowerCase().includes(q) ||
        c.docRefNo.toLowerCase().includes(q) ||
        c.commitmentCode.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.categoryLabel.toLowerCase().includes(q) ||
        c.sapTCode.toLowerCase().includes(q)
      );
    });
  }, [claims, searchText, statusFilter, advanceFilter, roundFilter, overdueOnly]);

  const totalFilteredAmount = useMemo(
    () => filtered.reduce((sum, c) => sum + c.requestedAmount, 0),
    [filtered],
  );

  const openDrawer = (claim: DisbursementClaim) => {
    setSelectedClaim(claim);
    setReviewSapCode(claim.sapTCode || (claim.isOverdueRound ? 'FAGLL03' : ''));
    setReviewNote(claim.financeNote || '');
  };

  const handleExportCsv = () => {
    const headers = [
      'เลขที่อ้างอิง อว.',
      'วันที่เอกสาร',
      'ชื่อกิจกรรม/โครงการ',
      'ภาควิชา/หน่วยงาน',
      'ผู้ขอเบิก',
      'ประเภทการรองจ่าย',
      'ปีงบประมาณ',
      'รอบงบประมาณ',
      'เดือนค่าใช้จ่าย',
      'รหัสภาระผูกพัน',
      'หมวดหมู่เบิกจ่าย',
      'จำนวนหน่วย',
      'หน่วยนับ',
      'ยอดขอเบิกจริง (บาท)',
      'เพดานตามระเบียบ (บาท)',
      'อยู่ในเกณฑ์อัตรา',
      'ประเภทใบเสร็จ',
      'สำเนาบัตรประชาชนบุคคลธรรมดา',
      'กำหนดส่งเบิก',
      'เกินรอบ 7 เม.ย./7 ต.ค.',
      'SAP TCode',
      'สถานะ',
    ];

    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = filtered.map((c) => [
      c.docRefNo,
      c.docDate,
      c.projectTitle,
      c.department,
      c.ownerName,
      ADVANCE_TYPE_LABELS[c.advanceType].label,
      c.fiscalYear,
      c.fiscalRound === 'round_1' ? 'รอบที่ 1 (ต.ค.-มี.ค.)' : 'รอบที่ 2 (เม.ย.-ก.ย.)',
      c.expenseMonth,
      c.commitmentCode,
      c.categoryLabel,
      c.unitCount,
      c.unitLabel,
      c.requestedAmount.toFixed(2),
      c.maxAllowedAmount.toFixed(2),
      c.isWithinRateLimit ? 'ผ่านเกณฑ์' : 'เกินเพดาน',
      RECEIPT_ISSUER_LABELS[c.receiptIssuerType],
      c.docsIndividualIdCopy ? 'แนบแล้ว' : 'ไม่ได้แนบ',
      c.deadlineDate,
      c.isOverdueRound ? 'เกินกำหนด (เสนอรองอธิการบดี)' : 'ปกติ',
      c.sapTCode || '-',
      STATUS_LABELS[c.status].label,
    ]);

    const csvString =
      '\uFEFF' +
      [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join(
        '\r\n',
      );
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `disbursement_commarts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAdminAction = async (targetStatus: ClaimStatus) => {
    if (!selectedClaim) return;
    setReviewLoading(true);
    try {
      await onAdminReview(selectedClaim.id, {
        status: targetStatus,
        sapTCode: reviewSapCode.trim(),
        financeNote: reviewNote.trim(),
        submitDate: selectedClaim.submitDate || new Date().toISOString().slice(0, 10),
        isOverdueRound: selectedClaim.isOverdueRound,
      });
      setSelectedClaim(null);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteClaim(id);
      if (selectedClaim?.id === id) setSelectedClaim(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            ทะเบียนรวบรวมข้อมูลการเบิกจ่ายทั้งหมด
          </h1>
          <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
            แสดง {filtered.length} จาก {claims.length} รายการ · ยอดรวมสุทธิ{' '}
            <span className="font-mono-num font-semibold text-slate-900">
              {formatBaht(totalFilteredAmount)} บาท
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            ส่งออก CSV (Excel)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์รายงานสรุป
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 no-print">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="ค้นหาชื่อโครงการ, เลขที่ อว., รหัสภาระผูกพัน 5032010312, SAP FAGLL03..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
            />
          </div>

          <select
            value={advanceFilter}
            onChange={(e) => setAdvanceFilter(e.target.value as 'all' | AdvanceType)}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
          >
            <option value="all">ทุกประเภทการรองจ่าย</option>
            {Object.entries(ADVANCE_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.short}
              </option>
            ))}
          </select>

          <select
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value as 'all' | FiscalRound)}
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
          >
            <option value="all">ทุกรอบงบประมาณ</option>
            <option value="round_1">รอบที่ 1 (1 ต.ค.–31 มี.ค.)</option>
            <option value="round_2">รอบที่ 2 (1 เม.ย.–30 ก.ย.)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['all', 'ทั้งหมด'],
                ['draft', 'ฉบับร่าง'],
                ['submitted', 'ส่งเบิกแล้ว'],
                ['verified', 'ตรวจหลักฐานแล้ว'],
                ['recorded', 'บันทึกบัญชีแล้ว'],
                ['returned', 'ส่งกลับแก้ไข'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === val
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => setOverdueOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-800 focus:ring-rose-800"
            />
            เฉพาะรายการเกินกำหนดรอบ 7 เม.ย. / 7 ต.ค. (FAGLL03)
          </label>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-6 space-y-3">
            <div className="h-11 bg-slate-100 rounded animate-pulse" />
            <div className="h-11 bg-slate-100 rounded animate-pulse" />
            <div className="h-11 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FileSpreadsheet className="w-9 h-9 text-pink-300 mx-auto" />
            <div className="text-sm font-medium text-slate-900">
              ไม่พบรายการเบิกจ่ายที่ตรงกับเงื่อนไข
            </div>
            <p className="text-xs text-slate-500">
              ปรับตัวกรองด้านบน หรือบันทึกรายการเบิกจ่ายใหม่เข้าสู่ทะเบียนรวบรวม
            </p>
            <button
              type="button"
              onClick={onNewClaim}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-medium rounded-lg transition-all"
            >
              บันทึกรายการเบิกจ่าย
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">เลขที่ อว. / เดือน</th>
                  <th className="py-3 px-4">กิจกรรม / โครงการ & หมวดเบิกจ่าย</th>
                  <th className="py-3 px-4 whitespace-nowrap">รหัสภาระผูกพัน</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">ยอดขอเบิก (฿)</th>
                  <th className="py-3 px-4 whitespace-nowrap">กำหนดส่ง / รอบ</th>
                  <th className="py-3 px-4 whitespace-nowrap">สถานะ & SAP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((claim) => {
                  const statusMeta = STATUS_LABELS[claim.status];
                  return (
                    <tr
                      key={claim.id}
                      onClick={() => openDrawer(claim)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono-num text-xs font-medium text-slate-900">
                          {claim.docRefNo || '-'}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {formatThaiMonth(claim.expenseMonth)}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top min-w-[260px] max-w-md">
                        <div className="font-medium text-slate-900 line-clamp-1">
                          {claim.projectTitle}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {claim.categoryLabel} · {claim.department}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono-num text-xs font-medium text-slate-800">
                          {claim.commitmentCode}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {ADVANCE_TYPE_LABELS[claim.advanceType].short}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                        <div
                          className={`font-mono-num font-semibold ${
                            claim.isWithinRateLimit ? 'text-slate-900' : 'text-red-700'
                          }`}
                        >
                          {formatBaht(claim.requestedAmount)}
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                          เพดาน {formatBaht(claim.maxAllowedAmount)}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono-num text-xs text-slate-800">
                          {formatThaiDate(claim.deadlineDate)}
                        </div>
                        <div className="text-xs mt-0.5">
                          {claim.isOverdueRound ? (
                            <span className="text-red-700 font-medium">
                              เกินรอบ (รายงานรองอธิการบดี)
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              {claim.fiscalRound === 'round_1' ? 'รอบ 1' : 'รอบ 2'} · พ.ศ.{' '}
                              {claim.fiscalYear}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                          {claim.status === 'recorded' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          ) : claim.status === 'returned' ? (
                            <AlertCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          )}
                          <span>{statusMeta.label}</span>
                        </div>
                        {claim.sapTCode && (
                          <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                            SAP: {claim.sapTCode}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspection & Finance Review Drawer */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSelectedClaim(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl bg-white h-full border-l border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="text-xs text-slate-500 font-mono-num">
                  {selectedClaim.docRefNo || 'ไม่ระบุเลขที่ อว.'} ·{' '}
                  {STATUS_LABELS[selectedClaim.status].label}
                </div>
                <h3 className="text-base font-bold text-slate-900 truncate mt-0.5">
                  {selectedClaim.projectTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClaim(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="ปิดรายละเอียด"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">ยอดขอเบิกจริง</div>
                  <div className="text-xl font-bold font-mono-num text-slate-900 mt-0.5">
                    {formatBaht(selectedClaim.requestedAmount)} บาท
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      selectedClaim.isWithinRateLimit ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    เพดานตามเกณฑ์ {formatBaht(selectedClaim.maxAllowedAmount)} บาท
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">กำหนดส่งตาม Timeline</div>
                  <div className="text-base font-semibold font-mono-num text-slate-900 mt-0.5">
                    {formatThaiDate(selectedClaim.deadlineDate)}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedClaim.isOverdueRound
                      ? 'ส่งหลัง 7 เม.ย./7 ต.ค. (เสนอรองอธิการบดี)'
                      : 'ส่งภายในรอบปกติ'}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="font-semibold text-slate-900 text-sm">รายละเอียดการเบิกจ่าย</div>
                <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100">
                  <span className="text-slate-500">ผู้ขอเบิก / หน่วยงาน</span>
                  <span className="col-span-2 text-slate-900">
                    {selectedClaim.ownerName} · {selectedClaim.department}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100">
                  <span className="text-slate-500">ประเภทการรองจ่าย</span>
                  <span className="col-span-2 text-slate-900">
                    {ADVANCE_TYPE_LABELS[selectedClaim.advanceType].label}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100">
                  <span className="text-slate-500">หมวดหมู่ / ข้อ</span>
                  <span className="col-span-2 text-slate-900">
                    {selectedClaim.categoryLabel} (รหัส {selectedClaim.commitmentCode})
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100">
                  <span className="text-slate-500">จำนวนนับ</span>
                  <span className="col-span-2 text-slate-900 font-mono-num">
                    {selectedClaim.unitCount} {selectedClaim.unitLabel}
                    {selectedClaim.secondaryCount > 1
                      ? ` × ${selectedClaim.secondaryCount}`
                      : ''}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100">
                  <span className="text-slate-500">ลักษณะใบเสร็จ</span>
                  <span className="col-span-2 text-slate-900">
                    {RECEIPT_ISSUER_LABELS[selectedClaim.receiptIssuerType]}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-semibold text-slate-900 text-sm">หลักฐานเอกสารแนบ</div>
                <ul className="space-y-1.5 text-slate-700">
                  <li>
                    • ใบเสร็จรับเงิน / ใบสำคัญรับเงิน:{' '}
                    <span className="font-medium">
                      {selectedClaim.docsReceipt ? 'ครบถ้วน' : 'ยังไม่แนบ'}
                    </span>
                  </li>
                  <li>
                    • สำเนาบัตรประชาชน (กรณีบุคคลธรรมดา):{' '}
                    <span className="font-medium">
                      {selectedClaim.docsIndividualIdCopy ? 'แนบแล้ว' : 'ไม่ได้แนบ'}
                    </span>
                  </li>
                  <li>
                    • หนังสือเชิญประชุม / วาระการประชุม:{' '}
                    <span className="font-medium">
                      {selectedClaim.docsInvitationAgenda ? 'แนบแล้ว' : 'ไม่ได้แนบ'}
                    </span>
                  </li>
                  <li>
                    • ใบเซ็นชื่อผู้เข้าร่วมประชุม:{' '}
                    <span className="font-medium">
                      {selectedClaim.docsSignInSheet ? 'แนบแล้ว' : 'ไม่ได้แนบ'}
                    </span>
                  </li>
                </ul>
                {selectedClaim.notes && (
                  <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                    หมายเหตุผู้เบิก: {selectedClaim.notes}
                  </div>
                )}
                {selectedClaim.financeNote && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950">
                    หมายเหตุงานการเงิน: {selectedClaim.financeNote}
                  </div>
                )}
              </div>

              {/* Owner Actions (Edit / Delete Draft) */}
              {selectedClaim.ownerId === currentUid &&
                (selectedClaim.status === 'draft' || selectedClaim.status === 'returned') && (
                  <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = selectedClaim;
                        setSelectedClaim(null);
                        onEditClaim(target);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-medium rounded-lg transition-all"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      แก้ไข / ส่งเบิกงานการเงิน
                    </button>
                    {selectedClaim.status === 'draft' && (
                      <button
                        type="button"
                        disabled={deletingId === selectedClaim.id}
                        onClick={() => handleDelete(selectedClaim.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {deletingId === selectedClaim.id ? 'กำลังลบ...' : 'ลบฉบับร่าง'}
                      </button>
                    )}
                  </div>
                )}

              {/* Finance Admin Review Controls (Step 3: ตรวจสอบ / ตั้งหนี้ก่อนวันที่ 10 & 15) */}
              {isFinanceAdmin && (
                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <div className="text-sm font-semibold text-slate-900">
                    ขั้นตอนที่ 3: การตรวจสอบและตั้งหนี้โดยงานการเงิน
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        SAP TCode / เลขที่ตั้งหนี้ (เช่น FAGLL03 หรือเลขบัญชี)
                      </label>
                      <input
                        type="text"
                        maxLength={30}
                        value={reviewSapCode}
                        onChange={(e) => setReviewSapCode(e.target.value)}
                        placeholder="FAGLL03"
                        className="w-full px-3 py-2 text-xs font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        ความเห็น / หมายเหตุงานการเงิน
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={reviewNote}
                        onChange={(e) => setReviewNote(e.target.value)}
                        placeholder="ระบุผลการตรวจเอกสาร หรือสิ่งที่ต้องแก้ไขเพิ่มเติม..."
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-800/20 focus:border-rose-800"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={reviewLoading}
                      onClick={() => handleAdminAction('verified')}
                      className="px-3.5 py-2 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                      ตรวจหลักฐานครบ (วันที่ 10)
                    </button>
                    <button
                      type="button"
                      disabled={reviewLoading}
                      onClick={() => handleAdminAction('recorded')}
                      className="px-3.5 py-2 text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                      ตั้งหนี้ & บันทึกบัญชีแล้ว (ก่อนวันที่ 15)
                    </button>
                    <button
                      type="button"
                      disabled={reviewLoading}
                      onClick={() => handleAdminAction('returned')}
                      className="px-3.5 py-2 text-xs font-medium bg-white border border-red-300 text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                      ส่งกลับแก้ไขเอกสาร
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
