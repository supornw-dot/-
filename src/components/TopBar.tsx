import React from 'react';
import { LogIn, LogOut, Menu, Plus } from 'lucide-react';
import { CommArtsLogo } from './CommArtsLogo';
import type { NavSection } from './Sidebar';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onNewClaim: () => void;
  userEmail: string | null;
  userName: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'ภาพรวมและปฏิทินการส่งเบิกจ่าย',
  ledger: 'ทะเบียนรวบรวมข้อมูลการเบิกจ่าย',
  create: 'บันทึกรายการเบิกจ่ายและตรวจเกณฑ์',
  rates: 'คู่มืออัตราเบิกจ่ายและแนวปฏิบัติ',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onOpenMobileMenu,
  onNewClaim,
  userEmail,
  userName,
  onSignIn,
  onSignOut,
}) => {
  return (
    <header className="h-16 bg-white/85 backdrop-blur-md border-b border-pink-200/70 px-4 lg:px-8 flex items-center justify-between gap-4 shrink-0 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="เปิดเมนู"
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-pink-50 hover:text-pink-700 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <CommArtsLogo size="sm" className="lg:hidden" />
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline font-medium text-pink-700 whitespace-nowrap">
              คณะนิเทศศาสตร์ จุฬาฯ
            </span>
            <span className="hidden sm:inline text-pink-300">/</span>
            <span className="font-semibold text-slate-900 truncate">
              {SECTION_TITLES[activeSection]}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        {userEmail ? (
          <>
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-900 max-w-[160px] truncate">
                {userName || userEmail}
              </span>
              <span className="text-slate-300">·</span>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-pink-700 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                ออกจากระบบ
              </button>
            </div>
            <button
              type="button"
              onClick={onNewClaim}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-sm font-medium rounded-lg shadow-xs transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              บันทึกรายการเบิกจ่าย
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-sm font-medium rounded-lg shadow-xs transition-all whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            เข้าสู่ระบบด้วย Google
          </button>
        )}
      </div>
    </header>
  );
};
