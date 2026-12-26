import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Download, Link2, Search } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { buildComplianceMatrixCSV, triggerDownload } from '../domain/exports.ts';
import { isEvidenceExpired, isJustifiedNA } from '../domain/readiness.ts';
import { ComplianceStatusText } from '../components/StatusText.tsx';
import type { ComplianceStatus, TeamRole } from '../domain/types.ts';

const STATUSES: ComplianceStatus[] = [
  'Compliant',
  'Partial',
  'Missing',
  'Needs Review',
  'Not Applicable',
];

export function ComplianceMatrixPage() {
  const {
    state,
    activeOpportunity,
    readiness,
    updateRequirement,
    toggleEvidenceOnRequirement,
    notify,
  } = useWorkspace();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [mandatoryOnly, setMandatoryOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(
    activeOpportunity.requirements.find((r) => r.complianceStatus === 'Missing')?.id || null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeOpportunity.requirements.filter((r) => {
      if (statusFilter !== 'All' && r.complianceStatus !== statusFilter) return false;
      if (mandatoryOnly && !r.mandatory) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [activeOpportunity.requirements, search, statusFilter, mandatoryOnly]);

  const handleExportCSV = () => {
    const csv = buildComplianceMatrixCSV(activeOpportunity, state.evidenceLibrary);
    triggerDownload(
      `${activeOpportunity.referenceId}_compliance_matrix.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    notify('Compliance matrix CSV downloaded.', 'success');
  };

  const evMap = useMemo(
    () => new Map(state.evidenceLibrary.map((e) => [e.id, e])),
    [state.evidenceLibrary]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
            Live Readiness: <strong className="text-slate-900 dark:text-white">{readiness.score}/100</strong> · {readiness.effectiveStatus} · {readiness.unresolvedMandatoryCount} mandatory blocker(s)
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Source-Linked Compliance Matrix
          </h2>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export Matrix CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requirement ID, title, or category..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
            {['All', ...STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === s
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={mandatoryOnly}
              onChange={(e) => setMandatoryOnly(e.target.checked)}
            />
            Mandatory only
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[920px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <th className="py-3 pl-4 pr-2 w-8" />
              <th className="py-3 px-2">ID / Type</th>
              <th className="py-3 px-2 w-[28%]">Requirement</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2">Evidence</th>
              <th className="py-3 px-2">Owner</th>
              <th className="py-3 px-2">Section</th>
              <th className="py-3 pl-2 pr-4">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {filtered.map((req) => {
              const isOpen = expandedId === req.id;
              const expiredAttached = req.evidenceIds.some((id) => {
                const ev = evMap.get(id);
                return ev && isEvidenceExpired(ev);
              });
              const unreviewedNA =
                req.complianceStatus === 'Not Applicable' && !isJustifiedNA(req);
              return (
                <React.Fragment key={req.id}>
                  <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30 align-top">
                    <td className="py-3 pl-4 pr-2">
                      <button
                        onClick={() => setExpandedId(isOpen ? null : req.id)}
                        aria-label={`Expand ${req.id}`}
                        className="p-0.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap">
                      <div className="font-mono font-semibold text-slate-900 dark:text-white">
                        {req.id}
                      </div>
                      <div className={`text-[11px] mt-0.5 ${req.mandatory ? 'text-red-700 dark:text-red-400 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
                        {req.mandatory ? 'Mandatory' : 'Preferred'} · {req.category}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {req.title}
                      </div>
                      {unreviewedNA && (
                        <div className="text-[11px] text-red-700 dark:text-red-400 mt-0.5">
                          N/A requires justification & review
                        </div>
                      )}
                      {expiredAttached && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                          Contains expired evidence record
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <select
                        aria-label={`Compliance status for ${req.id}`}
                        value={req.complianceStatus}
                        onChange={(e) =>
                          updateRequirement(req.id, {
                            complianceStatus: e.target.value as ComplianceStatus,
                          })
                        }
                        className="text-xs px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white mb-1"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <div>
                        <ComplianceStatusText status={req.complianceStatus} />
                      </div>
                    </td>
                    <td className="py-3 px-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {req.evidenceIds.length > 0 ? req.evidenceIds.join(', ') : (
                        <span className="text-red-700 dark:text-red-400 font-sans">None linked</span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <select
                        aria-label={`Owner for ${req.id}`}
                        value={req.owner}
                        onChange={(e) =>
                          updateRequirement(req.id, { owner: e.target.value as TeamRole })
                        }
                        className="text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="Proposal Owner">Proposal Owner</option>
                        <option value="Technical Lead">Technical Lead</option>
                        <option value="Finance Reviewer">Finance Reviewer</option>
                        <option value="Compliance Reviewer">Compliance Reviewer</option>
                        <option value="Final Approver">Final Approver</option>
                      </select>
                    </td>
                    <td className="py-3 px-2">
                      <select
                        aria-label={`Proposal section for ${req.id}`}
                        value={req.proposalSectionId || ''}
                        onChange={(e) =>
                          updateRequirement(req.id, {
                            proposalSectionId: e.target.value || null,
                          })
                        }
                        className="text-xs px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white max-w-[150px]"
                      >
                        <option value="">Unmapped</option>
                        {activeOpportunity.proposalSections.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-2 pr-4 font-medium whitespace-nowrap">
                      <span
                        className={
                          req.risk === 'Critical'
                            ? 'text-red-700 dark:text-red-400'
                            : req.risk === 'High'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-600 dark:text-slate-400'
                        }
                      >
                        {req.risk}
                      </span>
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="bg-slate-50 dark:bg-slate-900/40">
                      <td colSpan={8} className="px-6 py-5">
                        <div className="grid lg:grid-cols-12 gap-6">
                          {/* Source passage & notes */}
                          <div className="lg:col-span-6 space-y-4">
                            <div>
                              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                Original Source Passage ({req.sourceReference})
                              </div>
                              <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md p-3 leading-relaxed italic">
                                "{req.sourcePassage}"
                              </p>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                Reviewer Notes
                              </label>
                              <textarea
                                rows={2}
                                value={req.reviewerNotes}
                                onChange={(e) =>
                                  updateRequirement(req.id, { reviewerNotes: e.target.value })
                                }
                                placeholder="Add verification comments, blocker rationale, or Q&A tracking..."
                                className="w-full text-xs p-2.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-slate-900 dark:text-white"
                              />
                            </div>

                            {req.complianceStatus === 'Not Applicable' && (
                              <div className="p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2">
                                <label className="block text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                                  Mandatory Exclusion Justification (Required to exclude from readiness denominator)
                                </label>
                                <input
                                  value={req.naJustification || ''}
                                  onChange={(e) =>
                                    updateRequirement(req.id, { naJustification: e.target.value })
                                  }
                                  placeholder="Explain why this requirement does not apply..."
                                  className="w-full text-xs px-2.5 py-1.5 rounded border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                                />
                                <label className="inline-flex items-center gap-2 text-xs text-amber-900 dark:text-amber-200 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(req.naReviewed)}
                                    onChange={(e) =>
                                      updateRequirement(req.id, { naReviewed: e.target.checked })
                                    }
                                  />
                                  Reviewed and confirmed by Compliance Reviewer
                                </label>
                              </div>
                            )}
                          </div>

                          {/* Evidence linker */}
                          <div className="lg:col-span-6">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2 inline-flex items-center gap-1.5">
                              <Link2 className="w-3.5 h-3.5" />
                              Link Evidence Records ({req.evidenceIds.length} linked)
                            </div>
                            <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md">
                              {state.evidenceLibrary.map((ev) => {
                                const linked = req.evidenceIds.includes(ev.id);
                                const expired = isEvidenceExpired(ev);
                                return (
                                  <label
                                    key={ev.id}
                                    className="px-3 py-2 flex items-start gap-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={linked}
                                      onChange={() => toggleEvidenceOnRequirement(req.id, ev.id)}
                                      className="mt-0.5"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="font-medium text-slate-900 dark:text-white truncate">
                                        <span className="font-mono text-[11px] text-slate-500 mr-1.5">{ev.id}</span>
                                        {ev.title}
                                      </div>
                                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {ev.category} · {ev.verificationStatus}
                                        {expired ? (
                                          <span className="text-red-700 dark:text-red-400 font-medium"> · Expired ({ev.expirationDate})</span>
                                        ) : null}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
