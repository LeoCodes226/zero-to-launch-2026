import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { isEvidenceExpired } from '../domain/readiness.ts';
import { matchEvidenceToRequirement, type EvidenceMatchResult } from '../domain/matching.ts';
import { matchEvidenceSmart } from '../services/aiClient.ts';
import type { EvidenceCategory } from '../domain/types.ts';

const CATEGORIES: EvidenceCategory[] = [
  'Organization Profile',
  'Previous Project',
  'Case Study',
  'Certification',
  'Team Qualification',
  'Policy',
  'Technical Capability',
  'Financial Document',
  'Reference',
];

export function EvidenceLibraryPage() {
  const {
    state,
    activeOpportunity,
    addEvidence,
    updateEvidence,
    deleteEvidence,
    toggleEvidenceOnRequirement,
    notify,
  } = useWorkspace();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EvidenceCategory>('Case Study');
  const [description, setDescription] = useState('');
  const [source, setSource] = useState('');
  const [tags, setTags] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  // Matching state
  const [selectedReqId, setSelectedReqId] = useState(
    activeOpportunity.requirements.find((r) => r.complianceStatus === 'Missing')?.id ||
      activeOpportunity.requirements[0]?.id ||
      ''
  );
  const [matchingBusy, setMatchingBusy] = useState(false);
  const [matchMode, setMatchMode] = useState<'deterministic' | 'gemini'>('deterministic');
  const [aiMatches, setAiMatches] = useState<EvidenceMatchResult[] | null>(null);

  const selectedReq = activeOpportunity.requirements.find((r) => r.id === selectedReqId);

  const displayedMatches = useMemo(() => {
    if (aiMatches) return aiMatches;
    if (!selectedReq) return [];
    return matchEvidenceToRequirement(selectedReq, state.evidenceLibrary, 5);
  }, [aiMatches, selectedReq, state.evidenceLibrary]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.evidenceLibrary.filter((ev) => {
      if (catFilter !== 'All' && ev.category !== catFilter) return false;
      if (!q) return true;
      return (
        ev.id.toLowerCase().includes(q) ||
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [state.evidenceLibrary, search, catFilter]);

  const handleRunSmartMatch = async () => {
    if (!selectedReq) return;
    setMatchingBusy(true);
    try {
      const res = await matchEvidenceSmart(selectedReq, state.evidenceLibrary);
      setAiMatches(res.matches);
      setMatchMode(res.mode);
      notify(
        `Matched ${res.matches.length} candidate evidence records (${res.mode}).`,
        'success'
      );
    } finally {
      setMatchingBusy(false);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const nextNum = String(state.evidenceLibrary.length + 1).padStart(3, '0');
    addEvidence({
      id: `EVD-${nextNum}`,
      title: title.trim(),
      category,
      description: description.trim(),
      source: source.trim() || 'User-provided record',
      verificationStatus: 'Unverified',
      tags: tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      expirationDate: expirationDate || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
      synthetic: false,
    });
    setTitle('');
    setDescription('');
    setSource('');
    setTags('');
    setExpirationDate('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            {state.evidenceLibrary.length} records · {state.evidenceLibrary.filter((e) => isEvidenceExpired(e)).length} expired · {state.evidenceLibrary.filter((e) => e.verificationStatus !== 'Verified').length} unverified
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Evidence Library & Matching
          </h2>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Evidence Record
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Evidence title *"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EvidenceCategory)}
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Source / file reference"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Comma-separated tags"
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white sm:col-span-2"
            />
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Factual description of capability, certification, or reference..."
            className="w-full text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer">
              Save Record
            </button>
          </div>
        </form>
      )}

      {/* Requirement Relevance Matcher */}
      {selectedReq && (
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Evidence Relevance Matching ({activeOpportunity.code})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked using {matchMode === 'gemini' ? 'Gemini semantic matching' : 'deterministic keyword & category alignment'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedReqId}
                onChange={(e) => {
                  setSelectedReqId(e.target.value);
                  setAiMatches(null);
                  setMatchMode('deterministic');
                }}
                className="text-xs px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white max-w-xs"
              >
                {activeOpportunity.requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}: {r.title}
                  </option>
                ))}
              </select>
              <button
                onClick={handleRunSmartMatch}
                disabled={matchingBusy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap"
              >
                {matchingBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Run Smart Match
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
            {displayedMatches.map((m) => {
              const linked = selectedReq.evidenceIds.includes(m.evidence.id);
              const expired = isEvidenceExpired(m.evidence);
              return (
                <div key={m.evidence.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                        {m.score}%
                      </span>
                      <span className="font-mono text-slate-500">{m.evidence.id}</span>
                      <span className="font-medium text-slate-900 dark:text-white">{m.evidence.title}</span>
                      {expired && (
                        <span className="text-red-700 dark:text-red-400 font-medium">· Expired</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{m.rationale}</p>
                  </div>
                  <button
                    onClick={() => toggleEvidenceOnRequirement(selectedReq.id, m.evidence.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      linked
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700'
                    }`}
                  >
                    {linked ? 'Linked (Remove)' : `Link to ${selectedReq.id}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search evidence title, tags, or ID..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1220] text-slate-900 dark:text-white"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Repository Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((ev) => {
          const expired = isEvidenceExpired(ev);
          return (
            <div
              key={ev.id}
              className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{ev.id}</span> · {ev.category} · {ev.synthetic ? 'Synthetic' : 'Added'}
                  </div>
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {ev.title}
                  </h3>
                </div>
                <button
                  onClick={() => deleteEvidence(ev.id)}
                  aria-label={`Delete ${ev.id}`}
                  className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                {ev.description}
              </p>

              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Source: {ev.source}
                {ev.tags.length > 0 ? ` · Tags: ${ev.tags.join(', ')}` : ''}
              </div>

              <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  {ev.verificationStatus === 'Verified' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" /> {ev.verificationStatus}
                    </span>
                  )}
                  {expired && (
                    <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400 font-medium">
                      Expired ({ev.expirationDate})
                    </span>
                  )}
                  {!expired && ev.expirationDate && (
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      Expires {ev.expirationDate}
                    </span>
                  )}
                </div>

                <button
                  onClick={() =>
                    updateEvidence(ev.id, {
                      verificationStatus:
                        ev.verificationStatus === 'Verified' ? 'Unverified' : 'Verified',
                    })
                  }
                  className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {ev.verificationStatus === 'Verified' ? 'Mark Unverified' : 'Mark Verified'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
