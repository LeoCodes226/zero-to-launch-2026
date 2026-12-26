import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  History,
  Loader2,
  Wand2,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { draftProposalSection } from '../services/aiClient.ts';
import { buildProposalMarkdown, triggerDownload } from '../domain/exports.ts';
import type { ProposalSectionStatus, TeamRole } from '../domain/types.ts';

export function ProposalsPage() {
  const {
    state,
    activeOpportunity,
    health,
    updateProposalSection,
    addStageTrace,
    notify,
  } = useWorkspace();

  const sortedSections = [...activeOpportunity.proposalSections].sort((a, b) => a.order - b.order);
  const [selectedId, setSelectedId] = useState(sortedSections[0]?.id || '');
  const [generating, setGenerating] = useState(false);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [showRevisions, setShowRevisions] = useState(false);
  const [copied, setCopied] = useState(false);

  const selected =
    sortedSections.find((s) => s.id === selectedId) || sortedSections[0];

  const mappedReqs = activeOpportunity.requirements.filter(
    (r) =>
      r.proposalSectionId === selected?.id ||
      selected?.linkedRequirementIds.includes(r.id)
  );

  const placeholderCount = selected
    ? (selected.content.match(/\[NEEDS VERIFIED EVIDENCE\]/g) || []).length
    : 0;

  const handleGenerateOne = async () => {
    if (!selected) return;
    setGenerating(true);
    try {
      const res = await draftProposalSection(
        selected,
        activeOpportunity,
        state.organization,
        state.evidenceLibrary
      );
      updateProposalSection(
        selected.id,
        {
          content: res.content,
          status: selected.status === 'Not Started' ? 'Draft' : selected.status,
        },
        res.mode === 'gemini'
          ? `Generated via ${res.model} (${res.durationMs}ms)`
          : `Deterministic draft from workspace records`,
        res.mode
      );
      addStageTrace({
        id: `TR-DR-${Date.now()}`,
        stage: 'Draft Generation',
        status: res.mode === 'gemini' ? 'Completed' : 'Warning',
        engine: res.mode === 'gemini' ? 'Gemini' : 'Deterministic',
        timestamp: new Date().toISOString(),
        summary: `Drafted "${selected.title}" (${res.durationMs}ms).${res.fallbackReason ? ` ${res.fallbackReason}` : ''}`,
        references: [selected.id, ...mappedReqs.map((r) => r.id)],
      });
      notify(
        res.fallbackReason
          ? `Drafted deterministically (${selected.title})`
          : `Drafted with Gemini (${selected.title})`,
        res.mode === 'gemini' ? 'success' : 'info'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateAll = async () => {
    setGeneratingAll(true);
    try {
      let generatedCount = 0;
      for (const sec of sortedSections) {
        const res = await draftProposalSection(
          sec,
          activeOpportunity,
          state.organization,
          state.evidenceLibrary
        );
        updateProposalSection(
          sec.id,
          {
            content: res.content,
            status: sec.status === 'Approved' ? 'Approved' : 'Draft',
          },
          `Batch ${res.mode} draft generation`,
          res.mode
        );
        generatedCount++;
      }
      notify(`Generated drafts for all ${generatedCount} sections.`, 'success');
    } finally {
      setGeneratingAll(false);
    }
  };

  const handleCopy = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    notify('Section copied to clipboard.', 'success');
  };

  const handleDownloadFull = () => {
    const md = buildProposalMarkdown(activeOpportunity);
    triggerDownload(
      `${activeOpportunity.referenceId}_proposal_draft.md`,
      md,
      'text/markdown;charset=utf-8'
    );
    notify('Full proposal Markdown downloaded.', 'success');
  };

  if (!selected) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        No proposal sections found for this opportunity.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            {activeOpportunity.code} · {sortedSections.filter((s) => s.status === 'Approved').length}/{sortedSections.length} approved · Engine: {health.geminiConfigured ? `Gemini (${health.model})` : 'Deterministic Fallback'}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Evidence-Grounded Proposal Editor
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleGenerateAll}
            disabled={generatingAll || generating}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-md cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {generatingAll && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Generate Full Draft (12)
          </button>
          <button
            onClick={handleDownloadFull}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download Markdown
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Section Sidebar */}
        <div className="lg:col-span-4 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {sortedSections.map((sec) => {
            const active = sec.id === selected.id;
            const hasGap = sec.content.includes('[NEEDS VERIFIED EVIDENCE]');
            return (
              <button
                key={sec.id}
                onClick={() => setSelectedId(sec.id)}
                className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50/70 dark:bg-blue-950/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {String(sec.order).padStart(2, '0')}. {sec.title}
                  </span>
                  {hasGap && (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-label="Contains [NEEDS VERIFIED EVIDENCE]" />
                  )}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{sec.status}</span>
                  <span>{sec.owner}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editor Workspace */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {selected.order}. {selected.title}
                </h3>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {mappedReqs.length} requirement(s) mapped · {selected.revisions.length} revision(s) saved
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Section status"
                  value={selected.status}
                  onChange={(e) =>
                    updateProposalSection(selected.id, {
                      status: e.target.value as ProposalSectionStatus,
                    })
                  }
                  className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Draft">Draft</option>
                  <option value="In Review">In Review</option>
                  <option value="Approved">Approved</option>
                </select>
                <select
                  aria-label="Section owner"
                  value={selected.owner}
                  onChange={(e) =>
                    updateProposalSection(selected.id, {
                      owner: e.target.value as TeamRole,
                    })
                  }
                  className="text-xs px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="Proposal Owner">Proposal Owner</option>
                  <option value="Technical Lead">Technical Lead</option>
                  <option value="Finance Reviewer">Finance Reviewer</option>
                  <option value="Compliance Reviewer">Compliance Reviewer</option>
                  <option value="Final Approver">Final Approver</option>
                </select>
              </div>
            </div>

            {placeholderCount > 0 && (
              <div className="px-3 py-2 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Contains <strong>{placeholderCount}</strong> <code className="font-mono">[NEEDS VERIFIED EVIDENCE]</code> placeholder(s). Verify before marking Approved.
                </span>
              </div>
            )}

            <textarea
              rows={15}
              value={selected.content}
              onChange={(e) =>
                updateProposalSection(selected.id, { content: e.target.value })
              }
              className="w-full p-4 text-xs sm:text-[13px] font-mono leading-relaxed rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleGenerateOne}
                  disabled={generating || generatingAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {generating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  Generate Draft
                </button>
                <button
                  onClick={() =>
                    updateProposalSection(
                      selected.id,
                      { content: selected.content },
                      'Manual snapshot saved',
                      'manual'
                    )
                  }
                  className="px-3.5 py-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                >
                  Save Revision
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </button>
                <button
                  onClick={() => setShowRevisions((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                  History ({selected.revisions.length})
                </button>
              </div>
            </div>

            {showRevisions && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Revision History
                </div>
                {selected.revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">{rev.summary}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {rev.author} · {rev.mode} · {new Date(rev.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        updateProposalSection(
                          selected.id,
                          { content: rev.content },
                          `Restored revision ${rev.id}`,
                          'manual'
                        )
                      }
                      className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Requirement coverage for active section */}
          <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
              Mapped Requirement Coverage
            </h4>
            {mappedReqs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No requirements explicitly mapped to this section yet. Map them in the Compliance Matrix.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {mappedReqs.map((req) => (
                  <div key={req.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-slate-900 dark:text-white mr-2">{req.id}</span>
                      <span className="text-slate-600 dark:text-slate-300">{req.title}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {req.complianceStatus} · {req.evidenceIds.length} evd
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
