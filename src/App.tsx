import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Cloud,
  CloudOff,
  GraduationCap,
  LogIn,
  LogOut,
  MailCheck,
  Menu,
  Printer,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthPortalView } from './components/views/AuthPortalView';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import type { PrimaryNavId, TemplateId } from './types/library';

const WorkspaceSetupView = lazy(() =>
  import('./components/views/WorkspaceSetupView').then((m) => ({ default: m.WorkspaceSetupView }))
);
const DocumentPrintStudioView = lazy(() =>
  import('./components/views/DocumentPrintStudioView').then((m) => ({
    default: m.DocumentPrintStudioView,
  }))
);
const StudyHubView = lazy(() =>
  import('./components/views/StudyHubView').then((m) => ({ default: m.StudyHubView }))
);
const AdminConsoleView = lazy(() =>
  import('./components/views/AdminConsoleView').then((m) => ({ default: m.AdminConsoleView }))
);

interface NavItem {
  id: PrimaryNavId;
  labelSi: string;
  labelEn: string;
  icon: React.ReactNode;
}

const NAV_GROUPS: { headingSi: string; items: NavItem[] }[] = [
  {
    headingSi: 'පන්ච් කාඩ් පුස්තකාල පද්ධතිය',
    items: [
      {
        id: 'workspace-setup',
        labelSi: 'පාසල් සැකසුම, ගණනය සහ නාමාවලිය',
        labelEn: 'Setup, Calculator & Bulk Upload',
        icon: <Calculator className="w-4 h-4" />,
      },
      {
        id: 'punch-card-studio',
        labelSi: 'පන්ච් කාඩ් සැලසුම සහ මුද්‍රණය',
        labelEn: '10 Docs + School Customizer',
        icon: <Printer className="w-4 h-4" />,
      },
    ],
  },
  {
    headingSi: 'වෙනම අධ්‍යයන අංශය',
    items: [
      {
        id: 'study-hub',
        labelSi: 'අධ්‍යයන සහ පුහුණු අංශය',
        labelEn: 'Study, Lessons & Circular Guide',
        icon: <GraduationCap className="w-4 h-4" />,
      },
    ],
  },
];

const ADMIN_NAV_ITEM: NavItem = {
  id: 'admin',
  labelSi: 'පරිපාලක නඩත්තු පුවරුව',
  labelEn: 'Admin Maintenance',
  icon: <ShieldCheck className="w-4 h-4" />,
};

const ALL_NAV_ITEMS: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), ADMIN_NAV_ITEM];

const MainWorkspaceShell: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    emailVerified,
    cloudSynced,
    toastMessage,
    systemSettings,
    signOutUser,
    resendVerificationEmail,
    refreshEmailVerification,
    schoolProfile,
  } = useLibrary();

  const [demoMode, setDemoMode] = useState(false);
  const [activeSection, setActiveSection] = useState<PrimaryNavId>('workspace-setup');
  const [focusedTemplateId, setFocusedTemplateId] = useState<TemplateId | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [printPortalNode, setPrintPortalNode] = useState<React.ReactNode>(null);
  const [verifyingCheck, setVerifyingCheck] = useState(false);

  // Redirect non-admins safely away from admin console
  useEffect(() => {
    if (authReady && activeSection === 'admin' && !isAdmin) {
      setActiveSection('workspace-setup');
    }
  }, [authReady, activeSection, isAdmin]);

  const handleSelectSection = (id: PrimaryNavId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTemplate = (templateId: TemplateId) => {
    setFocusedTemplateId(templateId);
    handleSelectSection('punch-card-studio');
  };

  const handleSignOut = async () => {
    await signOutUser();
    setDemoMode(false);
    setFocusedTemplateId(undefined);
    setActiveSection('workspace-setup');
  };

  const handleCheckVerification = async () => {
    setVerifyingCheck(true);
    try {
      await refreshEmailVerification();
    } finally {
      setVerifyingCheck(false);
    }
  };

  // Prevent auth flash while Firebase restores existing session
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl px-8 py-7 text-center max-w-sm w-full">
          <div className="text-xs font-mono font-semibold text-[#0F5132]">
            SCHOOL LIBRARY SYSTEM
          </div>
          <div className="text-sm font-semibold text-slate-900 mt-2">
            පද්ධතිය සූදානම් වෙමින් පවතී...
          </div>
          <div className="text-xs text-slate-500 mt-1">Restoring school session</div>
        </div>
      </div>
    );
  }

  // Creative Entrance Portal for unauthenticated users (unless explicitly entered Demo Mode)
  if (!user && !demoMode) {
    return (
      <>
        <AuthPortalView
          onEnterDemo={() => {
            setDemoMode(true);
            setActiveSection('workspace-setup');
          }}
          onAdminSignedIn={() => {
            setActiveSection('admin');
          }}
        />
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg max-w-md"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  const activeNav = ALL_NAV_ITEMS.find((i) => i.id === activeSection) || ALL_NAV_ITEMS[0];

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Module Identity Header */}
      <div className="px-5 py-4 border-b border-slate-200">
        <div className="text-xs font-mono text-[#0F5132] font-semibold">
          PUNCH-CARD LIBRARY STUDIO
        </div>
        <div className="text-sm font-bold text-slate-900 leading-snug mt-0.5">
          පන්ච් කාඩ් පුස්තකාල පද්ධතිය
        </div>
        <div className="text-[11px] text-slate-500 mt-1 truncate">
          {schoolProfile.schoolName}
          {schoolProfile.schoolCode ? ` · ${schoolProfile.schoolCode}` : ''}
        </div>
      </div>

      {/* Simplified 3-Item Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {isAdmin && (
          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-semibold text-amber-700">
              පද්ධති පරිපාලනය
            </div>
            <button
              type="button"
              onClick={() => handleSelectSection('admin')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-left transition-colors ${
                activeSection === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-amber-50/70 text-amber-950 border border-amber-200/80 hover:bg-amber-100/70'
              }`}
            >
              <span
                className={
                  activeSection === 'admin' ? 'text-amber-300 shrink-0' : 'text-amber-700 shrink-0'
                }
              >
                {ADMIN_NAV_ITEM.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate leading-tight">
                  {ADMIN_NAV_ITEM.labelSi}
                </div>
                <div
                  className={`text-[10px] truncate mt-0.5 ${
                    activeSection === 'admin' ? 'text-slate-300' : 'text-amber-800/80'
                  }`}
                >
                  {ADMIN_NAV_ITEM.labelEn}
                </div>
              </div>
            </button>
          </div>
        )}

        {NAV_GROUPS.map((group) => (
          <div key={group.headingSi}>
            <div className="px-2.5 mb-2 text-[11px] font-semibold text-slate-400">
              {group.headingSi}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-left transition-colors ${
                      isActive
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className={isActive ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}>
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate leading-tight">
                        {item.labelSi}
                      </div>
                      <div
                        className={`text-[10px] truncate mt-0.5 ${
                          isActive ? 'text-emerald-100' : 'text-slate-400'
                        }`}
                      >
                        {item.labelEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Account & Cloud Database Sync Footer inside Sidebar */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        {user ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-emerald-800 font-medium">
              <Cloud className="w-4 h-4 text-[#0F5132] shrink-0" />
              <span className="truncate">
                {!emailVerified
                  ? 'විද්‍යුත් තැපෑල සත්‍යාපනය අවශ්‍යයි'
                  : cloudSynced
                  ? 'Cloud DB සම්බන්ධයි'
                  : 'සම්බන්ධ වෙමින්...'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              ඉවත් වන්න (Sign Out)
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <CloudOff className="w-4 h-4 text-slate-400 shrink-0" />
              <span>පෙරදසුන් ප්‍රකාරය (Demo)</span>
            </div>
            <button
              type="button"
              onClick={() => setDemoMode(false)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              පාසල් පිවිසුම / ලියාපදිංචිය
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const hasAnnouncement = Boolean(
    systemSettings.maintenanceMode || systemSettings.announcementSi.trim()
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 fixed inset-y-0 left-0 z-30">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[280px] max-w-[85vw] h-full shadow-xl">{renderSidebarNav()}</div>
          <div className="flex-1 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed top-3 right-3 p-2 bg-white rounded-lg shadow text-slate-700"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[272px] min-w-0 flex flex-col">
        {/* Clean 3-Zone Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 truncate max-w-[200px]">
                {schoolProfile.schoolName}
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNav.labelSi}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && activeSection !== 'admin' && (
              <button
                type="button"
                onClick={() => handleSelectSection('admin')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                පරිපාලක පුවරුව
              </button>
            )}
            {activeSection !== 'study-hub' && (
              <button
                type="button"
                onClick={() => handleSelectSection('study-hub')}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#0F5132]" />
                අධ්‍යයන අංශය
              </button>
            )}
            {activeSection !== 'punch-card-studio' && (
              <button
                type="button"
                onClick={() => handleSelectSection('punch-card-studio')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                පන්ච් කාඩ් මුද්‍රණය
              </button>
            )}
          </div>
        </header>

        {/* System Maintenance / Admin Announcement Banner */}
        {hasAnnouncement && (
          <div
            className={`px-4 sm:px-6 lg:px-8 py-2.5 border-b text-xs ${
              systemSettings.maintenanceMode
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    systemSettings.maintenanceMode ? 'text-amber-700' : 'text-slate-600'
                  }`}
                />
                <div>
                  {systemSettings.maintenanceMode && (
                    <span className="font-semibold mr-2">පද්ධති නඩත්තු නිවේදනය:</span>
                  )}
                  <span>
                    {systemSettings.announcementSi ||
                      'පද්ධතියේ නඩත්තු කටයුත්තක් ක්‍රියාත්මක වෙමින් පවතී. ඔබගේ දත්ත ආරක්ෂිතව සුරැකේ.'}
                  </span>
                </div>
              </div>
              {systemSettings.supportEmail && (
                <span className="font-mono text-[11px] opacity-80">
                  සහාය: {systemSettings.supportEmail}
                </span>
              )}
            </div>
          </div>
        )}

        {/* School Account Maintenance Hold Banner */}
        {user && schoolProfile.accountStatus === 'maintenance_hold' && (
          <div className="px-4 sm:px-6 lg:px-8 py-2.5 bg-red-50 border-b border-red-200 text-xs text-red-900">
            <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold">ගිණුම් නඩත්තු රඳවා තැබීම:</strong> ඔබේ පාසල්
                  ගිණුම පද්ධති පරිපාලක විසින් තාවකාලික නඩත්තු පරීක්ෂාවකට යොමු කර ඇත.
                </span>
              </div>
              {systemSettings.supportEmail && (
                <span className="font-mono text-[11px]">{systemSettings.supportEmail}</span>
              )}
            </div>
          </div>
        )}

        {/* Email Verification Banner */}
        {user && !emailVerified && (
          <div className="px-4 sm:px-6 lg:px-8 py-3 bg-emerald-50/70 border-b border-emerald-200 text-xs text-emerald-950">
            <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <MailCheck className="w-4 h-4 text-[#0F5132] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">
                    Cloud Database සුරැකීම සක්‍රීය කිරීමට ඔබගේ විද්‍යුත් තැපෑල ({user.email}) සත්‍යාපනය
                    කරන්න.
                  </span>{' '}
                  <span className="text-emerald-900/80">
                    ඔබගේ තැපැල් පෙට්ටියට ලැබුණු සබැඳිය ක්ලික් කර පහත බොත්තම ඔබන්න.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void resendVerificationEmail()}
                  className="px-3 py-1.5 text-xs font-medium text-emerald-900 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 whitespace-nowrap"
                >
                  ලිපිය නැවත යවන්න
                </button>
                <button
                  type="button"
                  disabled={verifyingCheck}
                  onClick={() => void handleCheckVerification()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D26] disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${verifyingCheck ? 'animate-spin' : ''}`} />
                  සත්‍යාපනය තහවුරු කරන්න
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Viewport — Clean 3-Section Architecture */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          <Suspense
            fallback={
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <div className="text-xs font-mono font-semibold text-[#0F5132]">LOADING MODULE</div>
                <div className="text-sm font-medium text-slate-700 mt-1">
                  කොටස පූරණය වෙමින් පවතී...
                </div>
              </div>
            }
          >
            {activeSection === 'workspace-setup' && (
              <WorkspaceSetupView
                onOpenTemplate={handleOpenTemplate}
                onNavigate={handleSelectSection}
              />
            )}
            {activeSection === 'punch-card-studio' && (
              <DocumentPrintStudioView
                initialTemplateId={focusedTemplateId}
                onPreparePrintPortal={setPrintPortalNode}
              />
            )}
            {activeSection === 'study-hub' && (
              <StudyHubView onPreparePrintPortal={setPrintPortalNode} />
            )}
            {activeSection === 'admin' && isAdmin && <AdminConsoleView />}
          </Suspense>
        </main>
      </div>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg max-w-md"
        >
          {toastMessage}
        </div>
      )}

      {/* Exact 100%-Scale Print Portal (visible only during @media print) */}
      <div id="print-portal-root" className="hidden print:block">
        {printPortalNode}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <LibraryProvider>
        <MainWorkspaceShell />
      </LibraryProvider>
    </ErrorBoundary>
  );
}
