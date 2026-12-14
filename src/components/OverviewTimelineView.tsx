import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileCheck2,
  FolderPlus,
} from 'lucide-react';
import campusBannerImg from '../assets/images/commarts_campus_banner_1797232232756.jpg';
import {
  ADVANCE_TYPE_LABELS,
  FISCAL_MONTHS_ROUND_1,
  FISCAL_MONTHS_ROUND_2,
  formatBaht,
  formatThaiDate,
  STATUS_LABELS,
} from '../data/disbursementRates';
import type { DisbursementClaim, FiscalRound } from '../types/disbursement';
import { CommArtsLogo } from './CommArtsLogo';

interface OverviewTimelineViewProps {
  claims: DisbursementClaim[];
  loading: boolean;
  onOpenClaim: (claim: DisbursementClaim) => void;
  onNewClaim: () => void;
  onSeedSamples: () => Promise<void>;
  seeding: boolean;
}

export const OverviewTimelineView: React.FC<OverviewTimelineViewProps> = ({
  claims,
  loading,
  onOpenClaim,
  onNewClaim,
  onSeedSamples,
  seeding,
}) => {
  const [selectedRound, setSelectedRound] = useState<'all' | FiscalRound>('all');

  const filteredClaims = useMemo(() => {
    if (selectedRound === 'all') return claims;
    return claims.filter((c) => c.fiscalRound === selectedRound);
  }, [claims, selectedRound]);

  const metrics = useMemo(() => {
    const totalRequested = filteredClaims.reduce((sum, c) => sum + c.requestedAmount, 0);
    const pendingSubmit = filteredClaims.filter(
      (c) => c.status === 'draft' || c.status === 'returned',
    );
    const awaitingFinance = filteredClaims.filter(
      (c) => c.status === 'submitted' || c.status === 'verified',
    );
    const recorded = filteredClaims.filter((c) => c.status === 'recorded');
    const overdueRound = filteredClaims.filter((c) => c.isOverdueRound);
    const overRate = filteredClaims.filter((c) => !c.isWithinRateLimit);

    return {
      totalRequested,
      pendingCount: pendingSubmit.length,
      pendingAmount: pendingSubmit.reduce((s, c) => s + c.requestedAmount, 0),
      awaitingCount: awaitingFinance.length,
      awaitingAmount: awaitingFinance.reduce((s, c) => s + c.requestedAmount, 0),
      recordedCount: recorded.length,
      recordedAmount: recorded.reduce((s, c) => s + c.requestedAmount, 0),
      overdueCount: overdueRound.length,
      overRateCount: overRate.length,
    };
  }, [filteredClaims]);

  const monthStats = useMemo(() => {
    const map = new Map<number, { count: number; amount: number; overdue: number }>();
    for (const c of claims) {
      const m = Number((c.expenseMonth || '').split('-')[1]);
      if (!m) continue;
      const prev = map.get(m) || { count: 0, amount: 0, overdue: 0 };
      map.set(m, {
        count: prev.count + 1,
        amount: prev.amount + c.requestedAmount,
        overdue: prev.overdue + (c.isOverdueRound ? 1 : 0),
      });
    }
    return map;
  }, [claims]);

  const priorityQueue = useMemo(() => {
    return [...filteredClaims]
      .filter((c) => c.status !== 'recorded')
      .sort((a, b) => a.deadlineDate.localeCompare(b.deadlineDate))
      .slice(0, 6);
  }, [filteredClaims]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Bright Faculty Welcome Strip */}
      <div className="relative overflow-hidden rounded-2xl border border-pink-200/80 bg-white/92 backdrop-blur-md shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <CommArtsLogo size="md" className="mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-pink-700">
                  คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย · งานการเงินและหน่วยยุทธศาสตร์
                </div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight mt-0.5 text-balance">
                  ภาพรวมการรวบรวมข้อมูลและ Timeline การรับ-ส่งหลักฐานการจ่าย
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  ติดตามกำหนดส่งเบิกภายในวันที่ 7 ของเดือนถัดไป · รอบที่ 1 (7 เม.ย.) · รอบที่ 2 (7 ต.ค.) · ตั้งหนี้และบันทึกก่อนวันที่ 10 และปิดงวดวันที่ 15
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-pink-100/70 rounded-xl shrink-0 self-start">
              <button
                type="button"
                onClick={() => setSelectedRound('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedRound === 'all'
                    ? 'bg-white text-pink-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ทั้งปีงบประมาณ
              </button>
              <button
                type="button"
                onClick={() => setSelectedRound('round_1')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedRound === 'round_1'
                    ? 'bg-white text-pink-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                รอบ 1 (ต.ค.–มี.ค.)
              </button>
              <button
                type="button"
                onClick={() => setSelectedRound('round_2')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedRound === 'round_2'
                    ? 'bg-white text-pink-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                รอบ 2 (เม.ย.–ก.ย.)
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative min-h-[150px] bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50">
            <img
              src={campusBannerImg}
              alt="คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-pink-900/10 to-white/40" />
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">ยอดรวมที่รวบรวมทั้งหมด</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">
            {formatBaht(metrics.totalRequested)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            บาท · {filteredClaims.length} รายการ
          </div>
        </div>

        <div className="bg-white/92 backdrop-blur-sm border border-amber-200/80 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">รอตรวจ / รอตั้งหนี้ (วันที่ 10)</div>
          <div className="mt-2 text-2xl font-bold text-amber-700 font-mono-num">
            {formatBaht(metrics.awaitingAmount)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.awaitingCount} รายการ · ฉบับร่าง/แก้ไข {metrics.pendingCount} รายการ
          </div>
        </div>

        <div className="bg-white/92 backdrop-blur-sm border border-emerald-200/80 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">บันทึกบัญชีก่อนปิดงวด (วันที่ 15)</div>
          <div className="mt-2 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatBaht(metrics.recordedAmount)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.recordedCount} รายการเรียบร้อย
          </div>
        </div>

        <div className="bg-white/92 backdrop-blur-sm border border-rose-200/80 rounded-xl p-5 shadow-xs">
          <div className="text-xs font-medium text-slate-500">เกินกำหนดรอบ / ติดตาม FAGLL03</div>
          <div
            className={`mt-2 text-2xl font-bold font-mono-num ${
              metrics.overdueCount > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {metrics.overdueCount} รายการ
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            เกินเพดานอัตรา {metrics.overRateCount} รายการ
          </div>
        </div>
      </div>

      {/* 3-Step Official Workflow & Round Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ขั้นตอนที่ 1: ปฏิทินรับ-ส่งหลักฐานการจ่ายรายเดือน (ภายในวันที่ 7 ของเดือนถัดไป)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                รอบที่ 1 (1 ต.ค. – 31 มี.ค.) ส่งตัดรอบ 7 เม.ย. · รอบที่ 2 (1 เม.ย. – 30 ก.ย.) ส่งตัดรอบ 7 ต.ค.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                รอบที่ 1 (6 เดือนแรก: 1 ต.ค. – 31 มี.ค. · เส้นตายรอบ 7 เมษายน)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {FISCAL_MONTHS_ROUND_1.map((m) => {
                  const stat = monthStats.get(m.monthNum);
                  return (
                    <div
                      key={m.monthNum}
                      className="border border-slate-200 rounded-lg p-3 bg-slate-50/70"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">{m.label}</span>
                        <span className="text-[11px] font-mono-num text-slate-500">
                          {stat ? `${stat.count}` : '0'}
                        </span>
                      </div>
                      <div className="mt-2 text-xs font-mono-num text-slate-700 truncate">
                        {stat ? `${formatBaht(stat.amount)}` : '0.00'}
                      </div>
                      {stat && stat.overdue > 0 && (
                        <div className="mt-1 text-[11px] font-medium text-red-700">
                          เกินรอบ {stat.overdue}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                รอบที่ 2 (6 เดือนหลัง: 1 เม.ย. – 30 ก.ย. · เส้นตายรอบ 7 ตุลาคม)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {FISCAL_MONTHS_ROUND_2.map((m) => {
                  const stat = monthStats.get(m.monthNum);
                  return (
                    <div
                      key={m.monthNum}
                      className="border border-slate-200 rounded-lg p-3 bg-slate-50/70"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">{m.label}</span>
                        <span className="text-[11px] font-mono-num text-slate-500">
                          {stat ? `${stat.count}` : '0'}
                        </span>
                      </div>
                      <div className="mt-2 text-xs font-mono-num text-slate-700 truncate">
                        {stat ? `${formatBaht(stat.amount)}` : '0.00'}
                      </div>
                      {stat && stat.overdue > 0 && (
                        <div className="mt-1 text-[11px] font-medium text-red-700">
                          เกินรอบ {stat.overdue}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
            <div>
              <div className="font-semibold text-slate-900 mb-1">1. รองจ่ายหมุนเวียน / อื่น</div>
              <p>ส่งเบิกที่งานการเงินของส่วนงานภายในวันที่ 7 ของเดือนถัดไปทุกเดือน</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 mb-1">2. กิจกรรม / โครงการ</div>
              <p>หากไม่ทยอยส่งทุกวันที่ 7 ให้นำส่งในรอบ 1/2 หรือภายในวันที่ 7 หลังสิ้นสุดกิจกรรม</p>
            </div>
            <div>
              <div className="font-semibold text-slate-900 mb-1">3. บริการวิชาการ / วิจัย</div>
              <p>รอบ 1 ส่ง 7 เม.ย. · รอบ 2 ส่ง 7 ต.ค. · งวดสิ้นสุดโครงการส่งภายใน 45 วัน</p>
            </div>
          </div>
        </div>

        {/* Steps 2 & 3 Compliance Protocol */}
        <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl p-6 space-y-5 shadow-xs">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              ขั้นตอนที่ 2–3: เกินกำหนด & การตั้งหนี้
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              แนวปฏิบัติของงานการเงินคณะนิเทศศาสตร์
            </p>
          </div>

          <div className="p-4 rounded-lg bg-amber-50/90 border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <AlertCircle className="w-4 h-4 shrink-0" />
              ขั้นตอนที่ 2: กรณีส่งเบิกหลัง 7 เม.ย. หรือ 7 ต.ค.
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              ต้องเสนอผู้มีอำนาจอนุมัติเบิกจ่าย พร้อมเสนอรายงานเพื่อทราบต่อ
              <span className="font-semibold"> “รองอธิการบดี” (รศ.ดร.เกรียงไกร บุญเลิศอุทัย)</span>
            </p>
          </div>

          <div className="p-4 rounded-lg bg-pink-50/60 border border-pink-200/70 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <FileCheck2 className="w-4 h-4 text-pink-600 shrink-0" />
              ขั้นตอนที่ 3: งานการเงินของส่วนงาน
            </div>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <li>• ตรวจสอบหลักฐานและตั้งหนี้/บันทึกรายการค่าใช้จ่ายภายใน <span className="font-semibold text-slate-900">วันที่ 10</span> ของเดือน</li>
              <li>• ปิดงวดบัญชีประจำเดือนใน <span className="font-semibold text-slate-900">วันที่ 15</span> ของแต่ละเดือน</li>
              <li>
                • ติดตามเอกสารค้างส่งเกิน 7 เม.ย. และ 7 ต.ค. ด้วย SAP TCode{' '}
                <span className="font-mono-num font-semibold text-slate-900">FAGLL03</span>
              </li>
            </ul>
          </div>

          {claims.length === 0 && !loading && (
            <div className="pt-2 border-t border-pink-100 space-y-2.5">
              <p className="text-xs text-slate-600">
                ยังไม่มีรายการเบิกจ่ายในระบบ คุณสามารถสร้างรายการใหม่หรือโหลดตัวอย่างตามระเบียบคณะฯ เพื่อทดสอบใช้งาน
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onNewClaim}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-medium rounded-lg transition-all whitespace-nowrap"
                >
                  บันทึกรายการแรก
                </button>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={onSeedSamples}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-pink-200 hover:bg-pink-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-pink-600" />
                  {seeding ? 'กำลังเพิ่มตัวอย่าง...' : 'เพิ่มข้อมูลตัวอย่าง 4 รายการ'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Priority Queue */}
      <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-pink-100 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              รายการที่ต้องติดตามและส่งเบิกตามกำหนดเวลา
            </h2>
            <p className="text-xs text-slate-500">
              เรียงตามกำหนดส่งเบิกใกล้ที่สุด (ยังไม่ปิดงวดบันทึกบัญชี)
            </p>
          </div>
          {claims.length > 0 && (
            <button
              type="button"
              onClick={onNewClaim}
              className="inline-flex items-center gap-1 text-xs font-medium text-pink-700 hover:text-pink-900 whitespace-nowrap shrink-0"
            >
              เพิ่มรายการใหม่
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
            <div className="h-10 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : priorityQueue.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            ไม่มีรายการค้างส่งหรือรอดำเนินการในขณะนี้
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {priorityQueue.map((claim) => {
              const statusMeta = STATUS_LABELS[claim.status];
              return (
                <button
                  key={claim.id}
                  type="button"
                  onClick={() => onOpenClaim(claim)}
                  className="w-full px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {claim.projectTitle}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-mono-num">{claim.docRefNo || 'ยังไม่ระบุ อว.'}</span>
                      <span>·</span>
                      <span>{ADVANCE_TYPE_LABELS[claim.advanceType].short}</span>
                      <span>·</span>
                      <span>{claim.department}</span>
                      {claim.isOverdueRound && (
                        <>
                          <span>·</span>
                          <span className="text-red-700 font-medium">
                            เกินกำหนดรอบ (เสนอรองอธิการบดี)
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">กำหนดส่ง</div>
                      <div className="text-xs font-mono-num font-medium text-slate-900">
                        {formatThaiDate(claim.deadlineDate)}
                      </div>
                    </div>
                    <div className="text-right min-w-[100px]">
                      <div className="text-sm font-semibold font-mono-num text-slate-900">
                        {formatBaht(claim.requestedAmount)} ฿
                      </div>
                      <div className="text-xs flex items-center justify-end gap-1 text-slate-600">
                        {claim.status === 'recorded' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        ) : claim.status === 'returned' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-red-700" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                        )}
                        <span>{statusMeta.label}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
