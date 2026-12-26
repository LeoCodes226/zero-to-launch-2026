import { useState } from 'react';
import { CheckCircle2, Download, Plus, ShieldAlert } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import {
  buildComplianceMatrixCSV,
  buildEvidenceIndexCSV,
  buildPrintableHTML,
  buildProposalMarkdown,
  buildReadinessReportMarkdown,
  buildSubmissionChecklistMarkdown,
  triggerDownload,
} from '../domain/exports.ts';
import { daysUntil, ReadinessStatusText } from '../components/StatusText.tsx';

export function SubmissionsPage() {
  const {
    state,
    activeOpportunity,
    readiness,
    toggleChecklistItem,
    addChecklistItem,
    confirmManualSubmission,
    notify,
  } = useWorkspace();
  const [newItemLabel, setNewItemLabel] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const days = daysUntil(activeOpportunity.deadline);
  const canMarkReady = readiness.override === 'None' && readiness.incompleteChecklistCount === 0;
  const computedStatus =
    activeOpportunity.submissionStatus === 'Manually Submitted'
      ? 'Manually Submitted'
      : readiness.override !== 'None'
        ? 'Blocked'
        : canMarkReady
          ? 'Ready for Submission'
          : 'In Review';

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemLabel.trim()) return;
    addChecklistItem({
      id: `CHK-${Date.now().toString().slice(-4)}`,
      label: newItemLabel.trim(),
      category: 'Attachment',
      required: true,
      completed: false,
      notes: 'Custom checklist item',
    });
    setNewItemLabel('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
            {activeOpportunity.referenceId} · Deadline: {activeOpportunity.deadline || 'Unknown'} ({activeOpportunity.timezone}){days !== null ? ` · ${days} days remaining` : ''}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Submission Control Center
          </h2>
        </div>
        <div className="text-xs font-semibold">
          Status: <ReadinessStatusText effectiveStatus={computedStatus} />
        </div>
      </div>

      {/* Instructions & blockers */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Submission Checklist (5% of Readiness Score)
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {activeOpportunity.checklist.filter((c) => c.completed).length}/{activeOpportunity.checklist.length} done
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {activeOpportunity.checklist.map((item) => (
              <label
                key={item.id}
                className="py-3 flex items-start gap-3 text-xs cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleChecklistItem(item.id)}
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className={`font-medium ${item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.category}
                    {item.required ? ' · Required' : ''}
                    {item.notes ? ` · ${item.notes}` : ''}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <form onSubmit={handleAddChecklist} className="flex gap-2 pt-2">
            <input
              value={newItemLabel}
              onChange={(e) => setNewItemLabel(e.target.value)}
              placeholder="Add attachment or checklist item..."
              className="flex-1 text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-700 text-white rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>

        {/* Export Package */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Download Response Package
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All exports reflect your live local edits immediately. No unimplemented formats are listed.
            </p>

            <div className="grid gap-2 pt-1">
              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_proposal_draft.md`,
                    buildProposalMarkdown(activeOpportunity),
                    'text/markdown;charset=utf-8'
                  );
                  notify('Proposal Markdown downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Proposal Draft (Markdown)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_compliance_matrix.csv`,
                    buildComplianceMatrixCSV(activeOpportunity, state.evidenceLibrary),
                    'text/csv;charset=utf-8'
                  );
                  notify('Compliance Matrix CSV downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Compliance Matrix (CSV)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_readiness_report.md`,
                    buildReadinessReportMarkdown(activeOpportunity, readiness),
                    'text/markdown;charset=utf-8'
                  );
                  notify('Readiness Report downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Readiness Report (Markdown)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `bidatlas_evidence_index.csv`,
                    buildEvidenceIndexCSV(state.evidenceLibrary),
                    'text/csv;charset=utf-8'
                  );
                  notify('Evidence Index CSV downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Evidence Index (CSV)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_checklist.md`,
                    buildSubmissionChecklistMarkdown(activeOpportunity, readiness),
                    'text/markdown;charset=utf-8'
                  );
                  notify('Submission Checklist downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Submission Checklist (Markdown)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_package.html`,
                    buildPrintableHTML(activeOpportunity, readiness),
                    'text/html;charset=utf-8'
                  );
                  notify('Printable HTML package downloaded (open and Print → Save PDF).', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Printable Package (HTML / Print to PDF)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>

              <button
                onClick={() => {
                  triggerDownload(
                    `${activeOpportunity.referenceId}_full_record.json`,
                    JSON.stringify(
                      {
                        exportedAt: new Date().toISOString(),
                        syntheticDemo: activeOpportunity.synthetic,
                        readiness,
                        opportunity: activeOpportunity,
                      },
                      null,
                      2
                    ),
                    'application/json;charset=utf-8'
                  );
                  notify('Complete JSON record downloaded.', 'success');
                }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
              >
                <span>Structured Archive (JSON)</span>
                <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </button>
            </div>
          </div>

          {/* Manual Submission Confirmation */}
          <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              External Submission Policy
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              BidAtlas AI never automatically submits applications to external buyer portals. Instructions: {activeOpportunity.submissionInstructions}
            </p>

            {readiness.override !== 'None' && (
              <div className="p-2.5 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-[11px] text-red-800 dark:text-red-200 flex items-start gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{readiness.unresolvedMandatoryCount} mandatory blocker(s) remain unresolved.</span>
              </div>
            )}

            {activeOpportunity.submissionStatus === 'Manually Submitted' ? (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Marked Manually Submitted ({activeOpportunity.manualSubmittedAt ? new Date(activeOpportunity.manualSubmittedAt).toLocaleString() : 'confirmed'})
              </div>
            ) : !confirmOpen ? (
              <button
                onClick={() => setConfirmOpen(true)}
                className="w-full py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md cursor-pointer"
              >
                Mark as Manually Submitted
              </button>
            ) : (
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                <p className="text-slate-700 dark:text-slate-300">
                  Confirm you completed external submission manually and wish to record this status locally.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      confirmManualSubmission();
                      setConfirmOpen(false);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer"
                  >
                    Confirm Submitted
                  </button>
                  <button
                    onClick={() => setConfirmOpen(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
