import { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { daysUntil, formatMoney, ReadinessStatusText } from '../components/StatusText.tsx';
import type { OpportunityType } from '../domain/types.ts';

export function OpportunitiesPage() {
  const { state, activeOpportunity, allReadiness, setActiveOpportunity, navigate, createOpportunityFromIntake } =
    useWorkspace();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [showCreate, setShowCreate] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newIssuer, setNewIssuer] = useState('');
  const [newType, setNewType] = useState<OpportunityType>('RFP');
  const [newCountry, setNewCountry] = useState('Germany');
  const [newCurrency, setNewCurrency] = useState('EUR');
  const [newBudget, setNewBudget] = useState('');
  const [newDeadline, setNewDeadline] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.opportunities.filter((o) => {
      if (typeFilter !== 'All' && o.type !== typeFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.issuer.toLowerCase().includes(q) ||
        o.referenceId.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q)
      );
    });
  }, [state.opportunities, search, typeFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = `opp-${Date.now()}`;
    const parsedBudget = newBudget.trim() ? Number(newBudget) : null;
    const code = `OPP-${String.fromCharCode(65 + state.opportunities.length)}`;
    createOpportunityFromIntake({
      id,
      code,
      title: newTitle.trim(),
      issuer: newIssuer.trim() || 'Unknown',
      referenceId: `REF-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
      type: newType,
      country: newCountry.trim() || 'Unknown',
      language: 'English',
      currency: newCurrency,
      budget: parsedBudget !== null && !Number.isNaN(parsedBudget) ? parsedBudget : null,
      deadline: newDeadline || '',
      timezone: 'UTC',
      stage: 'Qualification',
      submissionStatus: 'Draft',
      submissionInstructions: 'Needs Review',
      exclusions: [],
      imagePath: '/src/assets/images/hero_bidatlas_workspace_1798282452117.jpg',
      summary: 'User-created workspace opportunity. Upload a source document in /intake to extract requirements.',
      synthetic: false,
      evaluationCriteria: [],
      documents: [],
      requirements: [],
      proposalSections: [
        'Executive Summary',
        'Understanding of Requirements',
        'Technical Approach',
        'Implementation Methodology',
        'Project Timeline',
        'Team and Qualifications',
        'Relevant Experience',
        'Risk Management',
        'Monitoring and Evaluation',
        'Financial Narrative',
        'Compliance Statement',
        'Supporting Documents',
      ].map((title, idx) => ({
        id: `${code}-SEC-${String(idx + 1).padStart(2, '0')}`,
        order: idx + 1,
        title,
        status: 'Not Started',
        owner: 'Proposal Owner',
        content: '',
        linkedRequirementIds: [],
        linkedEvidenceIds: [],
        revisions: [],
        updatedAt: new Date().toISOString(),
      })),
      tasks: [],
      approvals: [
        { id: `${id}-APP-1`, role: 'Proposal Owner', label: 'Narrative Sign-off', status: 'Pending', notes: '' },
        { id: `${id}-APP-2`, role: 'Technical Lead', label: 'Technical Sign-off', status: 'Pending', notes: '' },
        { id: `${id}-APP-3`, role: 'Finance Reviewer', label: 'Financial Sign-off', status: 'Pending', notes: '' },
        { id: `${id}-APP-4`, role: 'Compliance Reviewer', label: 'Compliance Sign-off', status: 'Pending', notes: '' },
        { id: `${id}-APP-5`, role: 'Final Approver', label: 'Executive Release', status: 'Pending', notes: '' },
      ],
      checklist: [
        { id: `${id}-CHK-1`, label: 'Solicitation document reviewed', category: 'Compliance', required: true, completed: false, notes: '' },
        { id: `${id}-CHK-2`, label: 'Mandatory requirements verified', category: 'Compliance', required: true, completed: false, notes: '' },
      ],
      bidNoBid: {
        mandatoryEligibilityFailed: false,
        eligibilityFailureReason: '',
        factors: [
          { key: 'eligibility', label: 'Eligibility Alignment', score: null, weight: 20, notes: '' },
          { key: 'technical', label: 'Technical Capability', score: null, weight: 20, notes: '' },
          { key: 'evidence', label: 'Evidence Availability', score: null, weight: 15, notes: '' },
          { key: 'deadline', label: 'Deadline Feasibility', score: null, weight: 15, notes: '' },
          { key: 'capacity', label: 'Resource Capacity', score: null, weight: 10, notes: '' },
          { key: 'strategic', label: 'Strategic Relevance', score: null, weight: 10, notes: '' },
          { key: 'budget', label: 'Budget Compatibility', score: null, weight: 10, notes: '' },
        ],
      },
      traces: [],
    });
    setNewTitle('');
    setNewIssuer('');
    setNewBudget('');
    setNewDeadline('');
    setShowCreate(false);
    navigate('/intake');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Multi-Opportunity Pipeline · Local Browser Storage
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Opportunities ({state.opportunities.length})
          </h2>
        </div>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Opportunity
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4"
        >
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Create Opportunity Record
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Opportunity title *"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <input
              value={newIssuer}
              onChange={(e) => setNewIssuer(e.target.value)}
              placeholder="Issuer / Funder (blank = Unknown)"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as OpportunityType)}
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="RFP">RFP</option>
              <option value="Grant">Grant</option>
              <option value="Tender">Tender</option>
              <option value="Commercial Bid">Commercial Bid</option>
            </select>
            <input
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              placeholder="Country"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <div className="flex gap-2">
              <select
                value={newCurrency}
                onChange={(e) => setNewCurrency(e.target.value)}
                className="w-24 text-xs px-2 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
                <option value="BDT">BDT</option>
              </select>
              <input
                type="number"
                min="0"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                placeholder="Budget (optional)"
                className="flex-1 text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
            >
              Create & Open Intake
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & segmented filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, issuer, reference, or country..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
          {['All', 'RFP', 'Grant', 'Tender', 'Commercial Bid'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                typeFilter === t
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((opp) => {
          const r = allReadiness[opp.id];
          const isCurrent = opp.id === activeOpportunity.id;
          const due = daysUntil(opp.deadline);
          return (
            <div
              key={opp.id}
              className={`flex flex-col rounded-xl overflow-hidden bg-white dark:bg-[#0B1220] border transition-colors ${
                isCurrent
                  ? 'border-blue-600 dark:border-blue-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <img
                  src={opp.imagePath}
                  alt={opp.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                  {opp.code} · {opp.type} · {opp.country} · {opp.synthetic ? 'Synthetic Demo' : 'User Created'}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1 leading-snug">
                  {opp.title}
                </h3>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  {opp.issuer} · <span className="font-mono">{opp.referenceId}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1 mb-4">
                  {opp.summary}
                </p>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-200 dark:border-slate-800 text-xs tabular-nums mb-4">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Budget</div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {formatMoney(opp.budget, opp.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Deadline</div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {due !== null ? `${due}d (${opp.timezone})` : 'Unknown'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Readiness</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      {r.score}/100
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Requirements</div>
                    <div className="font-medium text-slate-900 dark:text-white">
                      {opp.requirements.length} ({r.unresolvedMandatoryCount} blocked)
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <ReadinessStatusText effectiveStatus={r.effectiveStatus} />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveOpportunity(opp.id);
                        navigate('/compliance');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                    >
                      {isCurrent ? 'Open Matrix' : 'Select & Open'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
