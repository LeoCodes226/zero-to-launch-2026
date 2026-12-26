import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckSquare,
  Compass,
  FileInput,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Gauge,
  LayoutDashboard,
  ListChecks,
  Lock,
  Menu,
  Moon,
  RotateCcw,
  Send,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { ReadinessStatusText } from './StatusText.tsx';

interface NavGroup {
  label: string;
  items: { path: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Proposal Workspace',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/opportunities', label: 'Opportunities', icon: FolderOpen },
      { path: '/intake', label: 'Document Intake', icon: FileInput },
      { path: '/requirements', label: 'Requirements', icon: ListChecks },
      { path: '/compliance', label: 'Compliance Matrix', icon: FileSpreadsheet },
      { path: '/knowledge', label: 'Evidence Library', icon: BookOpen },
      { path: '/proposals', label: 'Proposal Editor', icon: FileText },
    ],
  },
  {
    label: 'Governance & Delivery',
    items: [
      { path: '/review', label: 'Readiness & Bid Review', icon: Gauge },
      { path: '/collaboration', label: 'Tasks & Approvals', icon: Users },
      { path: '/submissions', label: 'Submissions & Exports', icon: Send },
      { path: '/analytics', label: 'Portfolio Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Evaluation & Reference',
    items: [
      { path: '/features', label: 'Feature Claims (01–12)', icon: CheckSquare },
      { path: '/business', label: 'Business Strategy', icon: Briefcase },
      { path: '/docs', label: 'Documentation', icon: Compass },
      { path: '/admin-demo', label: 'Admin Demo', icon: Activity },
      { path: '/privacy', label: 'Privacy & Security', icon: Lock },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  '/demo': 'Live Demo Workspace',
  '/dashboard': 'Executive Dashboard',
  '/opportunities': 'Opportunity Pipeline',
  '/intake': 'Document Intake',
  '/requirements': 'Extracted Requirements',
  '/compliance': 'Compliance Matrix',
  '/knowledge': 'Evidence Library',
  '/proposals': 'Proposal Editor',
  '/review': 'Readiness & Bid Review',
  '/collaboration': 'Tasks & Approvals',
  '/submissions': 'Submission Control Center',
  '/analytics': 'Portfolio Analytics',
  '/features': 'Numbered Feature Claims',
  '/business': 'Business & Scaling Strategy',
  '/docs': 'Technical Documentation',
  '/admin-demo': 'Admin Demo (Read-Only)',
  '/privacy': 'Data Handling & Security',
};

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    activeOpportunity,
    readiness,
    currentPath,
    navigate,
    setActiveOpportunity,
    toggleTheme,
    resetDemo,
    toast,
    clearToast,
  } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageTitle = ROUTE_TITLES[currentPath] || 'Workspace';

  const handleNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B1220] border-r border-slate-200 dark:border-slate-800">
      {/* Brand */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          onClick={() => handleNav('/')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          BidAtlas AI
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active opportunity selector */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <label
          htmlFor="opp-switcher"
          className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5"
        >
          Active Opportunity (Synthetic Demo)
        </label>
        <select
          id="opp-switcher"
          value={activeOpportunity.id}
          onChange={(e) => setActiveOpportunity(e.target.value)}
          className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-2 text-slate-900 dark:text-slate-100 focus:border-blue-600 cursor-pointer"
        >
          {state.opportunities.map((opp) => (
            <option key={opp.id} value={opp.id}>
              {opp.code} · {opp.title.length > 32 ? `${opp.title.slice(0, 32)}…` : opp.title}
            </option>
          ))}
        </select>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>Score: <strong className="text-slate-900 dark:text-slate-100">{readiness.score}/100</strong></span>
          <span>{readiness.unresolvedMandatoryCount} blocker(s)</span>
        </div>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  currentPath === item.path ||
                  (currentPath === '/demo' && item.path === '/dashboard');
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNav(item.path)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-[13px] font-medium rounded-md transition-colors text-left cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 opacity-85" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom local-storage notice + Reset */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
          <span>Browser-local persistence active (no login required).</span>
        </div>
        <button
          onClick={resetDemo}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#080E1A] text-slate-900 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {activeOpportunity.code}
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <ReadinessStatusText effectiveStatus={readiness.effectiveStatus} />
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {readiness.score}/100
              </span>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={`Switch to ${state.preferences.theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${state.preferences.theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {state.preferences.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => navigate('/submissions')}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Export Package
            </button>
          </div>
        </header>

        {/* Mandatory blocker banner (global within workspace when applicable) */}
        {readiness.override !== 'None' &&
          !['/features', '/business', '/docs', '/privacy', '/admin-demo'].includes(currentPath) && (
            <div className="px-4 sm:px-6 py-2.5 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900/60 flex flex-wrap items-center justify-between gap-2 text-xs text-red-800 dark:text-red-200 no-print">
              <div className="flex items-center gap-2 min-w-0">
                <strong className="font-semibold whitespace-nowrap">{readiness.override}:</strong>
                <span className="truncate">
                  {readiness.unresolvedMandatoryCount} mandatory requirement(s) unresolved on {activeOpportunity.referenceId}. Numeric readiness ({readiness.score}/100) cannot override mandatory blockers.
                </span>
              </div>
              <button
                onClick={() => navigate('/compliance')}
                className="font-semibold underline underline-offset-2 hover:text-red-950 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Resolve in Matrix
              </button>
            </div>
          )}

        {/* Viewport content */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>

      {/* Transient toast notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg border shadow-sm flex items-center justify-between gap-4 text-xs font-medium no-print ${
            toast.kind === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-100'
              : toast.kind === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-100'
                : toast.kind === 'error'
                  ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-100'
                  : 'bg-slate-900 border-slate-700 text-white dark:bg-slate-800'
          }`}
        >
          <span>{toast.text}</span>
          <button
            onClick={clearToast}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
