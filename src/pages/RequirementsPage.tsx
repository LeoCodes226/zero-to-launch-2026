import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import type { RequirementCategory, TeamRole, VerificationStatus } from '../domain/types.ts';

export function RequirementsPage() {
  const { activeOpportunity, addRequirement, updateRequirement, deleteRequirement, navigate } =
    useWorkspace();
  const [search, setSearch] = useState('');
  const [mandatoryFilter, setMandatoryFilter] = useState<'all' | 'mandatory' | 'preferred'>('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<RequirementCategory>('Technical');
  const [newMandatory, setNewMandatory] = useState(true);
  const [newSourceRef, setNewSourceRef] = useState('Manual entry');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeOpportunity.requirements.filter((r) => {
      if (mandatoryFilter === 'mandatory' && !r.mandatory) return false;
      if (mandatoryFilter === 'preferred' && r.mandatory) return false;
      if (flaggedOnly && !r.ambiguityFlag && r.verificationStatus !== 'Flagged') return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.sourceReference.toLowerCase().includes(q)
      );
    });
  }, [activeOpportunity.requirements, search, mandatoryFilter, flaggedOnly]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    addRequirement({
      id: `REQ-MAN-${String(Math.floor(Math.random() * 900) + 100)}`,
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      mandatory: newMandatory,
      sourceReference: newSourceRef.trim() || 'Manual entry',
      sourcePassage: newDesc.trim(),
      confidence: 1,
      verificationStatus: 'Needs Review',
      owner: newCategory === 'Financial' ? 'Finance Reviewer' : newCategory === 'Technical' ? 'Technical Lead' : 'Compliance Reviewer',
      complianceStatus: 'Needs Review',
      evidenceIds: [],
      proposalSectionId: null,
      risk: newMandatory ? 'High' : 'Medium',
      reviewerNotes: '',
      ambiguityFlag: false,
    });
    setNewTitle('');
    setNewDesc('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            {activeOpportunity.code} · {activeOpportunity.requirements.filter((r) => r.mandatory).length} mandatory · {activeOpportunity.requirements.filter((r) => !r.mandatory).length} preferred
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Extracted Requirements
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/compliance')}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-md cursor-pointer whitespace-nowrap"
          >
            Open Compliance Matrix
          </button>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Requirement
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Short requirement title *"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as RequirementCategory)}
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              {['Eligibility', 'Mandatory', 'Technical', 'Deliverable', 'Certification', 'Evaluation', 'Submission', 'Financial', 'Security', 'Legal'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              value={newSourceRef}
              onChange={(e) => setNewSourceRef(e.target.value)}
              placeholder="Source reference (section name)"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <textarea
            required
            rows={2}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Exact requirement text or obligation..."
            className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          <div className="flex items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newMandatory}
                onChange={(e) => setNewMandatory(e.target.checked)}
              />
              Mark as mandatory requirement
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer">
                Save Requirement
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, text, or source reference..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
            {(['all', 'mandatory', 'preferred'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMandatoryFilter(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                  mandatoryFilter === m
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={flaggedOnly}
              onChange={(e) => setFlaggedOnly(e.target.checked)}
            />
            Flagged / Ambiguous only
          </label>
        </div>
      </div>

      {/* Requirement List */}
      <div className="rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No requirements match the current filter.
          </div>
        ) : (
          filtered.map((req) => (
            <div key={req.id} className="p-5 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">{req.id}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-600 dark:text-slate-400">{req.category}</span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className={`font-semibold ${req.mandatory ? 'text-red-700 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}>
                      {req.mandatory ? 'Mandatory' : 'Preferred'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      Conf. {Math.round(req.confidence * 100)}%
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {req.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {req.description}
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    Source ({req.sourceReference}): <span className="italic">"{req.sourcePassage}"</span>
                  </div>
                  {req.ambiguityFlag && (
                    <div className="inline-flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Ambiguity flagged: {req.ambiguityNote || 'Clarify with issuer Q&A.'}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Verification status for ${req.id}`}
                    value={req.verificationStatus}
                    onChange={(e) =>
                      updateRequirement(req.id, {
                        verificationStatus: e.target.value as VerificationStatus,
                      })
                    }
                    className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Needs Review">Needs Review</option>
                    <option value="Unverified">Unverified</option>
                    <option value="Flagged">Flagged</option>
                  </select>
                  <select
                    aria-label={`Owner for ${req.id}`}
                    value={req.owner}
                    onChange={(e) =>
                      updateRequirement(req.id, { owner: e.target.value as TeamRole })
                    }
                    className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="Proposal Owner">Proposal Owner</option>
                    <option value="Technical Lead">Technical Lead</option>
                    <option value="Finance Reviewer">Finance Reviewer</option>
                    <option value="Compliance Reviewer">Compliance Reviewer</option>
                    <option value="Final Approver">Final Approver</option>
                  </select>
                  <button
                    onClick={() => updateRequirement(req.id, { mandatory: !req.mandatory })}
                    className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {req.mandatory ? 'Set Preferred' : 'Set Mandatory'}
                  </button>
                  <button
                    onClick={() => deleteRequirement(req.id)}
                    aria-label={`Delete ${req.id}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
