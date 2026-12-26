import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Layers,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { formatMoney } from './StatusText.tsx';

const WORKFLOW_STAGES = [
  {
    id: 'intake',
    step: '01',
    title: 'Document Intake',
    route: '/intake',
    summary:
      'Upload TXT or readable PDF notices, paste raw solicitation text, or load pre-seeded synthetic tenders with validation and untrusted-input scanning.',
    example: 'Input: NCTA_Smart_City_RFP_Extract.txt · 3.1 KB · 0 embedded instruction flags',
  },
  {
    id: 'extract',
    step: '02',
    title: 'Requirement Extraction',
    route: '/requirements',
    summary:
      'Structure mandatory vs. preferred clauses, evaluation weights, budgets, deadlines, and exact verbatim source passages without inventing missing page numbers.',
    example: 'Extracted: 9 requirements (8 mandatory, 1 preferred) · 4 explicit evaluation weights',
  },
  {
    id: 'compliance',
    step: '03',
    title: 'Compliance Matrix',
    route: '/compliance',
    summary:
      'Link verified evidence to every obligation, assign reviewers, track ambiguity notes, and block submission whenever a mandatory clause remains unresolved.',
    example: 'REQ-SC-003 (Penetration Test) · Mandatory · Missing · Triggers Submission Blocked',
  },
  {
    id: 'evidence',
    step: '04',
    title: 'Evidence Matching',
    route: '/knowledge',
    summary:
      'Rank organizational certifications, case studies, financials, and policies with transparent match rationales while flagging expired or unverified records.',
    example: 'EVD-002 Nordic BRT Case Study · Verified · Matches REQ-SC-005 (GTFS-RT APIs)',
  },
  {
    id: 'drafting',
    step: '05',
    title: 'Proposal Generation',
    route: '/proposals',
    summary:
      'Draft 12 editable proposal sections grounded strictly in linked evidence IDs, explicitly inserting [NEEDS VERIFIED EVIDENCE] rather than hallucinating facts.',
    example: 'Cites REQ-SC-005 & EVD-002 · Inserts [NEEDS VERIFIED EVIDENCE] for unsigned pen test',
  },
  {
    id: 'readiness',
    step: '06',
    title: 'Readiness & Exports',
    route: '/submissions',
    summary:
      'Deterministic 0–100 weighted scoring synchronized to approvals and checklists, with one-click CSV, Markdown, JSON, and printable HTML exports.',
    example: '35% Mandatory · 20% Overall · 15% Evidence · 15% Draft · 10% Approvals · 5% Checklist',
  },
];

const SEGMENTS = [
  { name: 'Consulting Firms', detail: 'Accelerate public-sector RFP responses across multi-practice bid teams with reusable case study evidence.' },
  { name: 'NGOs & Non-Profits', detail: 'Map complex donor grant compliance, safeguarding policies, and logical framework deliverables.' },
  { name: 'Universities & Research', detail: 'Coordinate consortium eligibility checks, PI credentials, and multi-funder reporting clauses.' },
  { name: 'SMEs & Enterprises', detail: 'Run disciplined Bid / No-Bid triage and protect margin against hidden mandatory exclusions.' },
];

export function LandingPage() {
  const { navigate, state, allReadiness, setActiveOpportunity } = useWorkspace();
  const [activeStage, setActiveStage] = useState(WORKFLOW_STAGES[2]);

  const openOpportunity = (oppId: string) => {
    setActiveOpportunity(oppId);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080E1A] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            BidAtlas AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button onClick={() => navigate('/features')} className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Features
            </button>
            <button onClick={() => navigate('/business')} className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Strategy
            </button>
            <button onClick={() => navigate('/docs')} className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Documentation
            </button>
            <button onClick={() => navigate('/privacy')} className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              Security
            </button>
          </nav>

          <button
            onClick={() => navigate('/demo')}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Try Live Demo
          </button>
        </div>
      </header>

      {/* Hero Split */}
      <section className="max-w-[1280px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-4">
              Global Proposal Intelligence Operating System · Grants, RFPs & Tenders
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08] mb-5">
              From opportunity to submission. With confidence.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[58ch] mb-8">
              BidAtlas AI turns dense solicitation documents into source-linked requirements, live compliance matrices, verified evidence mappings, evidence-grounded drafts, and deterministic readiness scoring.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => navigate('/demo')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Try Live Demo
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/features')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Inspect 12 Feature Claims
              </button>
            </div>
            <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
              No login required · Three synthetic demo opportunities pre-loaded · Local browser persistence
            </p>
          </div>

          <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[300px]">
            <img
              src="/src/assets/images/hero_bidatlas_workspace_1798282452117.jpg"
              alt="BidAtlas AI global proposal strategy workspace at twilight"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 text-white">
              <div className="text-xs text-slate-300 mb-1">
                Mandatory Blocker Governance
              </div>
              <div className="font-display text-lg font-semibold leading-snug">
                No opportunity can claim full compliance while a mandatory requirement remains unresolved.
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-column system overview strip below hero split */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">12</div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Testable functional claims at /features</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">3</div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Synthetic global tenders pre-seeded</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">6</div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Weighted readiness scoring dimensions</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">4</div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">Export formats (CSV, MD, JSON, Print HTML)</div>
          </div>
        </div>
      </section>

      {/* Interactive Workflow Preview */}
      <section className="bg-white dark:bg-[#0B1220] border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
              End-to-end proposal intelligence workflow
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Select any stage below to inspect the mechanism and jump straight into that working view in the live workspace.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {WORKFLOW_STAGES.map((stage) => {
                const isSelected = activeStage.id === stage.id;
                return (
                  <button
                    key={stage.id}
                    onClick={() => setActiveStage(stage)}
                    className={`w-full py-4 px-3 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/35 text-blue-900 dark:text-blue-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {stage.step}.
                      </span>
                      <span className="font-display font-semibold text-sm truncate">
                        {stage.title}
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'opacity-30'}`} />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-6 sm:p-8">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-400 mb-2">
                Stage {activeStage.step} of 06
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-3">
                {activeStage.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {activeStage.summary}
              </p>
              <div className="p-4 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300 mb-6">
                {activeStage.example}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => navigate(activeStage.route)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                >
                  Open {activeStage.title}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Route: <code className="font-mono">{activeStage.route}</code>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Synthetic Demo Opportunities Showcase */}
      <section className="max-w-[1280px] mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
              Three synthetic demo opportunities
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Clearly labeled synthetic solicitations covering municipal RFPs, coastal climate grants, and digital health tenders. None represent authentic active tenders.
            </p>
          </div>
          <button
            onClick={() => navigate('/opportunities')}
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View full pipeline
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {state.opportunities.map((opp) => {
            const r = allReadiness[opp.id];
            return (
              <div
                key={opp.id}
                className="flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1220]"
              >
                <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={opp.imagePath}
                    alt={opp.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    {opp.type} · {opp.country} · Synthetic
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2 leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 flex-1">
                    {opp.summary}
                  </p>
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs tabular-nums mb-4">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {formatMoney(opp.budget, opp.currency)}
                    </span>
                    <span className={`font-semibold inline-flex items-center gap-1 ${r.override === 'Submission Blocked' ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {r.override === 'Submission Blocked' ? <ShieldAlert className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      {r.score}/100
                    </span>
                  </div>
                  <button
                    onClick={() => openOpportunity(opp.id)}
                    className="w-full py-2 text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  >
                    Open Workspace
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Segments & Architectural Integrity */}
      <section className="bg-white dark:bg-[#0B1220] border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1280px] mx-auto px-6 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
              Built for teams where compliance is non-negotiable
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Proposal teams do not lose solely on prose quality — they lose on missed mandatory annexes, expired certificates, and unverified capability claims.
            </p>
            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <FileSearch className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Every requirement cites its original passage from the uploaded solicitation text.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Uploaded documents are treated as untrusted data with prompt-injection screening.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0 mt-0.5" />
                <span>Honest deterministic fallbacks operate transparently whenever Gemini is unconfigured.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            {SEGMENTS.map((seg) => (
              <div key={seg.name} className="p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  {seg.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {seg.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-display font-semibold text-slate-900 dark:text-white">BidAtlas AI</span>
            <span className="mx-2">·</span>
            <span>From Opportunity to Submission. With Confidence.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button onClick={() => navigate('/features')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">Features</button>
            <button onClick={() => navigate('/business')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">Business Strategy</button>
            <button onClick={() => navigate('/docs')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">Docs</button>
            <button onClick={() => navigate('/admin-demo')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">Admin Demo</button>
            <button onClick={() => navigate('/privacy')} className="hover:text-slate-900 dark:hover:text-white cursor-pointer">Privacy & Security</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
