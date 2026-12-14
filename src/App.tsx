import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { BookOpen, CalendarClock, CheckCircle2, FileText, LogIn, ShieldCheck } from 'lucide-react';
import brightBackdropImg from './assets/images/commarts_bright_backdrop_1797232233860.jpg';
import campusBannerImg from './assets/images/commarts_campus_banner_1797232232756.jpg';
import { ClaimFormView } from './components/ClaimFormView';
import { CommArtsLogo } from './components/CommArtsLogo';
import { DisbursementLedgerView } from './components/DisbursementLedgerView';
import { OverviewTimelineView } from './components/OverviewTimelineView';
import { RateReferenceView } from './components/RateReferenceView';
import { type NavSection, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { FACULTY_DEPARTMENTS } from './data/disbursementRates';
import { auth, googleProvider } from './firebase';
import {
  checkIsAdmin,
  createDisbursement,
  deleteDisbursement,
  ensureUserProfile,
  fetchDisbursements,
  reviewDisbursementByAdmin,
  seedSampleClaims,
  updateDisbursementByOwner,
} from './services/disbursementService';
import type { ClaimStatus, DisbursementClaim, DisbursementInput, UserProfile } from './types/disbursement';

export function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isFinanceAdmin, setIsFinanceAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [claims, setClaims] = useState<DisbursementClaim[]>([]);
  const [claimsLoading, setClaimsLoading] = useState(false);
  const [claimsError, setClaimsError] = useState<string | null>(null);
  const [editingClaim, setEditingClaim] = useState<DisbursementClaim | null>(null);
  const [preselectedClauseId, setPreselectedClauseId] = useState<string | null>(null);
  const [selectedLedgerClaimId, setSelectedLedgerClaimId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setIsFinanceAdmin(false);
        setClaims([]);
      }
    });
    return unsubscribe;
  }, []);

  const loadWorkspaceData = useCallback(async (currentUser: User) => {
    setClaimsLoading(true);
    setClaimsError(null);
    try {
      const [userProf, adminFlag] = await Promise.all([
        ensureUserProfile(
          currentUser.uid,
          currentUser.displayName || currentUser.email || 'ผู้ใช้งาน',
          currentUser.email || '',
          FACULTY_DEPARTMENTS[7],
        ),
        checkIsAdmin(currentUser.uid, currentUser.email),
      ]);
      setProfile(userProf);
      setIsFinanceAdmin(adminFlag);
      const list = await fetchDisbursements(currentUser.uid, adminFlag);
      setClaims(list);
    } catch (err) {
      setClaimsError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรายการเบิกจ่ายได้');
    } finally {
      setClaimsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      loadWorkspaceData(user);
    }
  }, [authReady, user, loadWorkspaceData]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `ไม่สามารถเข้าสู่ระบบได้: ${err.message}`
          : 'ไม่สามารถเข้าสู่ระบบ Google ได้',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveSection('overview');
  };

  const handleSaveClaim = async (input: DisbursementInput, existingId?: string) => {
    if (!user) return;
    if (existingId) {
      await updateDisbursementByOwner(existingId, input);
    } else {
      await createDisbursement(input);
    }
    setEditingClaim(null);
    setPreselectedClauseId(null);
    await loadWorkspaceData(user);
    setActiveSection('ledger');
  };

  const handleDeleteClaim = async (id: string) => {
    if (!user) return;
    await deleteDisbursement(id);
    await loadWorkspaceData(user);
  };

  const handleAdminReview = async (
    id: string,
    payload: {
      status: ClaimStatus;
      sapTCode: string;
      financeNote: string;
      submitDate: string;
      isOverdueRound: boolean;
    },
  ) => {
    if (!user) return;
    await reviewDisbursementByAdmin(id, payload);
    await loadWorkspaceData(user);
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedSampleClaims(
        user.uid,
        profile?.displayName || user.displayName || 'เจ้าหน้าที่คณะนิเทศศาสตร์',
        profile?.department || FACULTY_DEPARTMENTS[7],
      );
      await loadWorkspaceData(user);
    } finally {
      setSeeding(false);
    }
  };

  const handleNewClaim = () => {
    setEditingClaim(null);
    setPreselectedClauseId(null);
    setActiveSection('create');
  };

  const handleUseRateClause = (clauseId: string) => {
    setEditingClaim(null);
    setPreselectedClauseId(clauseId);
    setActiveSection('create');
  };

  const overdueCount = useMemo(
    () => claims.filter((c) => c.isOverdueRound && c.status !== 'recorded').length,
    [claims],
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-amber-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-sm text-slate-700">
          <CommArtsLogo size="lg" />
          <span>กำลังเชื่อมต่อระบบฐานข้อมูล...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex bg-gradient-to-br from-pink-50 via-rose-50/50 to-sky-50">
      {/* Bright luminous ambient campus backdrop layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden no-print"
      >
        <img
          src={brightBackdropImg}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-pink-50/70 via-white/65 to-sky-50/75" />
        <div className="absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full bg-pink-300/25 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 w-[380px] h-[380px] rounded-full bg-amber-200/30 blur-3xl" />
      </div>

      <div className="relative z-10 flex min-h-screen w-full">
        <Sidebar
          activeSection={activeSection}
          onNavigate={(sec) => {
            if (sec !== 'create') {
              setEditingClaim(null);
            }
            setActiveSection(sec);
          }}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          isFinanceAdmin={isFinanceAdmin}
          userDepartment={profile?.department || 'คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย'}
          claimCount={claims.length}
          overdueCount={overdueCount}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar
            activeSection={activeSection}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onNewClaim={handleNewClaim}
            userEmail={user?.email || null}
            userName={profile?.displayName || user?.displayName || null}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
          />

          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            {!user && activeSection !== 'rates' ? (
              <div className="max-w-5xl mx-auto py-4 sm:py-8 space-y-6">
                <div className="bg-white/92 backdrop-blur-md border border-pink-200/80 rounded-2xl overflow-hidden shadow-sm">
                  {/* Bright Campus Hero Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6 flex flex-col justify-center">
                      <div className="flex items-center gap-3.5">
                        <CommArtsLogo size="lg" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-pink-700">
                            คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย · งานการเงินและหน่วยยุทธศาสตร์
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Faculty of Communication Arts, Chulalongkorn University
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                          ระบบรวบรวมข้อมูลการเบิกจ่ายและตรวจสอบเกณฑ์อัตรา
                        </h1>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          บันทึกและรวบรวมหลักฐานการเบิกจ่ายงบประมาณตามประกาศคณะนิเทศศาสตร์ พ.ศ. 2563 แนวปฏิบัติค่าอาหารประชุม อว 64.10/ยต.024 และปฏิทิน Timeline การรับ-ส่งหลักฐานการจ่ายเข้าสู่ระบบ SAP
                        </p>
                      </div>

                      {authError && (
                        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                          {authError}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleSignIn}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-sm font-medium rounded-xl shadow-xs transition-all whitespace-nowrap"
                        >
                          <LogIn className="w-4 h-4" />
                          เข้าสู่ระบบด้วย Google เพื่อเริ่มรวบรวมข้อมูล
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSection('rates')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-pink-200 hover:bg-pink-50/70 text-slate-700 text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
                        >
                          <BookOpen className="w-4 h-4 text-pink-600" />
                          เปิดดูตารางอัตราเบิกจ่าย 2563 / 2569
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50">
                      <img
                        src={campusBannerImg}
                        alt="บรรยากาศอาคารคณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover lg:h-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/15 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white space-y-0.5">
                        <div className="text-xs font-semibold text-pink-200">
                          Faculty of Communication Arts
                        </div>
                        <div className="text-sm font-medium">
                          ศูนย์กลางรวบรวมหลักฐานเบิกจ่ายและปฏิทินส่งงานการเงิน
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 lg:px-10 py-6 border-t border-pink-100 bg-gradient-to-r from-pink-50/40 via-white to-amber-50/40 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-600">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" />
                        ตรวจสอบเพดานอัตโนมัติ
                      </div>
                      <p className="leading-relaxed">
                        ครอบคลุมค่าอาหารว่าง/อาหารประชุม (5032010312, 5032999901) เบี้ยประชุม ค่าสอน วิทยากร และนิสิตช่วยงาน
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <CalendarClock className="w-4 h-4 text-pink-600 shrink-0" />
                        แจ้งเตือน Timeline รอบ 1 / รอบ 2
                      </div>
                      <p className="leading-relaxed">
                        คำนวณกำหนดส่งวันที่ 7 ของเดือนถัดไป เส้นตาย 7 เม.ย. / 7 ต.ค. และงวดปิดโครงการ 45 วัน พร้อม TCode FAGLL03
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <FileText className="w-4 h-4 text-pink-600 shrink-0" />
                        เช็กเอกสารแนบก่อนส่งเบิก
                      </div>
                      <p className="leading-relaxed">
                        ตรวจสอบใบเสร็จบุคคลธรรมดา (แนบสำเนาบัตรประชาชน) หนังสือเชิญประชุม และใบเซ็นชื่อ พร้อมส่งออก CSV
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 px-1">
                  <ShieldCheck className="w-4 h-4 text-pink-600 shrink-0" />
                  <span>
                    ข้อมูลถูกจัดเก็บแยกสิทธิ์ตามบัญชีผู้ใช้งาน และเจ้าหน้าที่งานการเงินที่ได้รับสิทธิ์ตรวจสอบ
                  </span>
                </div>
              </div>
            ) : (
            <>
              {claimsError && (
                <div className="max-w-7xl mx-auto mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900">
                  {claimsError}
                </div>
              )}

              {activeSection === 'overview' && user && (
                <OverviewTimelineView
                  claims={claims}
                  loading={claimsLoading}
                  onOpenClaim={(claim) => {
                    setSelectedLedgerClaimId(claim.id);
                    setActiveSection('ledger');
                  }}
                  onNewClaim={handleNewClaim}
                  onSeedSamples={handleSeedSamples}
                  seeding={seeding}
                />
              )}

              {activeSection === 'ledger' && user && (
                <DisbursementLedgerView
                  claims={claims}
                  loading={claimsLoading}
                  isFinanceAdmin={isFinanceAdmin}
                  currentUid={user.uid}
                  onEditClaim={(claim) => {
                    setEditingClaim(claim);
                    setActiveSection('create');
                  }}
                  onDeleteClaim={handleDeleteClaim}
                  onAdminReview={handleAdminReview}
                  onNewClaim={handleNewClaim}
                  initialSelectedClaimId={selectedLedgerClaimId}
                  onClearInitialSelectedClaim={() => setSelectedLedgerClaimId(null)}
                />
              )}

              {activeSection === 'create' && user && (
                <ClaimFormView
                  uid={user.uid}
                  defaultOwnerName={profile?.displayName || user.displayName || 'ผู้ขอเบิกจ่าย'}
                  defaultDepartment={profile?.department || FACULTY_DEPARTMENTS[7]}
                  initialClaim={editingClaim}
                  initialRateClauseId={preselectedClauseId}
                  onCancel={() => {
                    setEditingClaim(null);
                    setPreselectedClauseId(null);
                    setActiveSection('ledger');
                  }}
                  onSave={handleSaveClaim}
                />
              )}

              {activeSection === 'rates' && (
                <RateReferenceView
                  onUseRateClause={handleUseRateClause}
                  canCreateClaim={Boolean(user)}
                />
              )}
            </>
          )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
