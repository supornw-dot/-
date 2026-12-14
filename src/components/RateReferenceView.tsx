import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Search } from 'lucide-react';
import {
  computeMaxAllowedAmount,
  formatBaht,
  RATE_CLAUSES,
  type RateClauseItem,
} from '../data/disbursementRates';

interface RateReferenceViewProps {
  onUseRateClause: (clauseId: string) => void;
  canCreateClaim: boolean;
}

export const RateReferenceView: React.FC<RateReferenceViewProps> = ({
  onUseRateClause,
  canCreateClaim,
}) => {
  const [queryText, setQueryText] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'memo_2569' | 'announce_2563'>('all');
  const [calcClause, setCalcClause] = useState<RateClauseItem>(RATE_CLAUSES[0]);
  const [calcUnits, setCalcUnits] = useState(15);
  const [calcSecondary, setCalcSecondary] = useState(1);

  const filteredRates = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return RATE_CLAUSES.filter((r) => {
      if (sourceFilter !== 'all' && r.sourceDoc !== sourceFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.clauseRef.toLowerCase().includes(q) ||
        r.sectionGroup.toLowerCase().includes(q) ||
        r.commitmentCode.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [queryText, sourceFilter]);

  const calcTotal = useMemo(
    () => computeMaxAllowedAmount(calcClause, calcUnits, calcSecondary),
    [calcClause, calcUnits, calcSecondary],
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            คู่มืออัตราเบิกจ่ายและแนวปฏิบัติ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            รวบรวมจากประกาศคณะนิเทศศาสตร์ พ.ศ. 2563 (26 มิ.ย. 2563) และบันทึกข้อความ อว 64.10/ยต.024 (มีผล 3 ส.ค. 2569)
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start shrink-0">
          <button
            type="button"
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              sourceFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ทุกประกาศ ({RATE_CLAUSES.length})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('memo_2569')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              sourceFilter === 'memo_2569'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            อว 64.10/ยต.024 (อาหารประชุม)
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('announce_2563')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              sourceFilter === 'announce_2563'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ประกาศ พ.ศ. 2563 (ข้อ 9–57)
          </button>
        </div>
      </div>

      {/* Quick Estimator Bar */}
      <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl p-5 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
          <Calculator className="w-4 h-4 text-pink-600" />
          เครื่องคำนวณเพดานงบประมาณเบิกจ่ายเบื้องต้น
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-600 mb-1">รายการอัตรา</label>
            <select
              value={calcClause.id}
              onChange={(e) => {
                const found = RATE_CLAUSES.find((r) => r.id === e.target.value);
                if (found) setCalcClause(found);
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600/20 focus:border-pink-600"
            >
              {RATE_CLAUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.clauseRef}] {item.title} ({formatBaht(item.ratePerUnit)} บ.)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                {calcClause.unitLabel}
              </label>
              <input
                type="number"
                min={1}
                value={calcUnits}
                onChange={(e) => setCalcUnits(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-300 rounded-lg"
              />
            </div>
            {calcClause.rateMode === 'cap_two_dim' && (
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  {calcClause.secondaryUnitLabel}
                </label>
                <input
                  type="number"
                  min={1}
                  value={calcSecondary}
                  onChange={(e) => setCalcSecondary(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-300 rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-lg bg-pink-50/60 border border-pink-200/70">
            <div>
              <div className="text-[11px] text-slate-500">เพดานสูงสุด</div>
              <div className="text-base font-bold font-mono-num text-slate-900">
                {formatBaht(calcTotal)} ฿
              </div>
            </div>
            {canCreateClaim && (
              <button
                type="button"
                onClick={() => onUseRateClause(calcClause.id)}
                className="text-xs font-medium text-pink-700 hover:text-pink-900 whitespace-nowrap"
              >
                กรอกเบิก →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Search & Directory Table */}
      <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-pink-100">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="ค้นหาข้อประกาศ, ค่าอาหาร, วิทยากร, นิสิต, 5032010312..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600/20 focus:border-pink-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-pink-100 bg-pink-50/50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">ข้ออ้างอิง</th>
                <th className="py-3 px-4">รายการและเงื่อนไขการเบิกจ่าย</th>
                <th className="py-3 px-4 whitespace-nowrap">รหัสภาระผูกพัน</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">อัตราเบิกจ่าย (บาท)</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredRates.map((item) => (
                <tr key={item.id} className="hover:bg-pink-50/40 transition-colors">
                  <td className="py-3 px-4 align-top whitespace-nowrap font-mono-num text-xs font-semibold text-slate-900">
                    {item.clauseRef}
                  </td>
                  <td className="py-3 px-4 align-top">
                    <div className="font-medium text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.description}</div>
                    {item.specialNote && (
                      <div className="text-xs text-pink-700 mt-1">{item.specialNote}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap font-mono-num text-xs text-slate-700">
                    {item.commitmentCode}
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                    <span className="font-mono-num font-semibold text-slate-900">
                      {formatBaht(item.ratePerUnit)}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">
                      /{item.unitLabel}
                      {item.secondaryUnitLabel ? `/${item.secondaryUnitLabel}` : ''}
                    </span>
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                    {canCreateClaim ? (
                      <button
                        type="button"
                        onClick={() => onUseRateClause(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-pink-700 hover:text-pink-900"
                      >
                        ใช้เกณฑ์นี้
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCalcClause(item)}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        คำนวณ
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Institutional Rules Summary Footer */}
      <div className="bg-white/92 backdrop-blur-sm border border-pink-200/70 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 shadow-xs">
        <div>
          <div className="font-semibold text-slate-900 mb-1">
            เงื่อนไขค่าอาหารประชุม (อว 64.10/ยต.024)
          </div>
          <p>
            ภายในคณะ: อาหารว่าง 100 บ./คน · อาหาร 200 บ./คน | ภายนอกคณะ: อาหารว่าง 150 บ./คน · อาหาร 250 บ./คน (อาหารมื้อหลักเบิกได้เมื่อคาบเกี่ยว 09.00–16.00 น.)
          </p>
        </div>
        <div>
          <div className="font-semibold text-slate-900 mb-1">
            หมายเหตุใบเสร็จรับเงินบุคคลธรรมดา
          </div>
          <p>
            การออกใบเสร็จสามารถออกโดยบุคคลธรรมดาได้ แต่ต้องแนบสำเนาบัตรประชาชนพร้อมลงนามรับรองสำเนาถูกต้องประกอบการเบิกจ่ายทุกครั้ง
          </p>
        </div>
        <div>
          <div className="font-semibold text-slate-900 mb-1">
            กำหนดส่งและติดตาม SAP FAGLL03
          </div>
          <p>
            ส่งเบิกภายในวันที่ 7 ของเดือนถัดไป (หรือ 45 วันหลังสิ้นสุดโครงการวิจัย) หากเกิน 7 เม.ย./7 ต.ค. ต้องเสนอผู้มีอำนาจและรายงานรองอธิการบดี
          </p>
        </div>
      </div>
    </div>
  );
};
