import React from 'react';
import {
  BookOpen,
  CalendarClock,
  FilePlus2,
  TableProperties,
  X,
} from 'lucide-react';
import { CommArtsLogo } from './CommArtsLogo';

export type NavSection = 'overview' | 'ledger' | 'create' | 'rates';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isFinanceAdmin: boolean;
  userDepartment: string;
  claimCount: number;
  overdueCount: number;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'ภาพรวมและ Timeline', icon: CalendarClock },
  { id: 'ledger', label: 'ทะเบียนรวบรวมการเบิกจ่าย', icon: TableProperties },
  { id: 'create', label: 'บันทึกรายการเบิกจ่าย', icon: FilePlus2 },
  { id: 'rates', label: 'คู่มืออัตราเบิกจ่าย 2563/2569', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  isFinanceAdmin,
  userDepartment,
  claimCount,
  overdueCount,
}) => {
  const content = (
    <div className="h-full flex flex-col bg-white/90 backdrop-blur-md border-r border-pink-200/70 w-68 shadow-sm">
      <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-b border-pink-100 bg-gradient-to-r from-pink-50/90 via-white to-amber-50/70 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <CommArtsLogo size="md" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 truncate">
              คณะนิเทศศาสตร์ จุฬาฯ
            </div>
            <div className="text-[11px] font-medium text-pink-700 truncate">
              ระบบรวบรวมข้อมูลการเบิกจ่าย
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="ปิดเมนู"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-pink-50 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto" aria-label="เมนูหลัก">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500/15 via-rose-500/10 to-amber-400/10 text-pink-900 shadow-xs ring-1 ring-pink-200/80'
                  : 'text-slate-600 hover:bg-pink-50/70 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-pink-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </span>
              {item.id === 'ledger' && claimCount > 0 && (
                <span className="text-xs font-mono-num text-pink-700 font-semibold shrink-0">
                  {claimCount}
                </span>
              )}
              {item.id === 'overview' && overdueCount > 0 && (
                <span className="text-xs font-mono-num font-semibold text-red-700 shrink-0">
                  !{overdueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-pink-100 bg-gradient-to-b from-white/70 to-pink-50/60 space-y-2 text-xs text-slate-600">
        <div className="font-semibold text-slate-900 truncate">
          {isFinanceAdmin ? 'สิทธิ์: งานการเงินของส่วนงาน' : 'สิทธิ์: ผู้เบิกจ่าย / โครงการ'}
        </div>
        <div className="text-slate-600 truncate">{userDepartment}</div>
        <div className="pt-2 border-t border-pink-100 text-[11px] text-slate-500 leading-relaxed">
          อ้างอิง: ประกาศ 2563 · อว 64.10/ยต.024 · Timeline SAP FAGLL03
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 no-print">{content}</aside>
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
