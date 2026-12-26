import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { ReadinessStatusText } from '../components/StatusText.tsx';

export function ReviewPage() {
  const { activeOpportunity, readiness, bidNoBid, updateBidNoBid, navigate } = useWorkspace();

  const handleFactorChange = (
    key: string,
    patch: { score?: number | null; weight?: number; notes?: string }
  ) => {
    updateBidNoBid({
      ...activeOpportunity.bidNoBid,
      factors: activeOpportunity.bidNoBid.factors.map((f) =>
        f.key === key ? { ...f, ...patch } : f
      ),
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            {activeOpportunity.code} · Deterministic Scoring & Pursuit Qualification
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Readiness & Bid / No-Bid Review
          </h2>
        </div>
        <ReadinessStatusText effectiveStatus={readiness.effectiveStatus} />
      </div>

      {/* Deterministic Readiness Score */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Composite Readiness Score
            </div>
            <div className="font-mono text-5xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {readiness.score}
              <span className="text-xl font-normal text-slate-400">/100</span>
            </div>
            <div className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Band: {readiness.category}
            </div>
          </div>

          {readiness.override !== 'None' && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">{readiness.override}</div>
                <p className="mt-0.5">
                  {readiness.unresolvedMandatoryCount} mandatory requirement(s) remain unresolved ({readiness.missingMandatoryCount} missing, {readiness.partialMandatoryCount} partial, {readiness.needsReviewMandatoryCount} needs review).
                </p>
              </div>
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Categories: 0–39 Critical · 40–69 At Risk · 70–89 Needs Final Review · 90–100 High Readiness. This score measures submission preparedness, never probability of winning.
          </p>
        </div>

        <div className="lg:col-span-8 p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Weighted Formula Breakdown (Sum = {readiness.exactScore.toFixed(1)} / 100)
          </h3>
          <div className="space-y-4">
            {readiness.components.map((c) => {
              const pct = c.rawRatio !== null ? Math.round(c.rawRatio * 100) : 0;
              return (
                <div key={c.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {c.label} <span className="text-slate-500 font-normal">({c.weight}%)</span>
                    </div>
                    <div className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {c.weightedPoints.toFixed(1)} / {c.weight}.0 pts
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        c.insufficientData
                          ? 'bg-slate-400'
                          : pct >= 85
                            ? 'bg-emerald-600'
                            : pct >= 55
                              ? 'bg-blue-600'
                              : 'bg-red-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {c.numeratorLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bid / No-Bid Intelligence */}
      <div className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Bid / No-Bid Intelligence
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust factor scores, weights, or mark inputs Unknown to test recommendation sensitivity.
            </p>
          </div>
          <div className="text-left md:text-right">
            <div
              className={`font-display text-lg font-bold ${
                bidNoBid.recommendation === 'Proceed'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : bidNoBid.recommendation === 'Do Not Proceed'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {bidNoBid.recommendation}
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              Score: {bidNoBid.weightedScore ?? 'N/A'}/100 · Confidence: {bidNoBid.confidencePercent}%
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          {bidNoBid.rationale}
        </p>

        {/* Mandatory eligibility blocker toggle */}
        <div className="p-3.5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={activeOpportunity.bidNoBid.mandatoryEligibilityFailed}
              onChange={(e) =>
                updateBidNoBid({
                  ...activeOpportunity.bidNoBid,
                  mandatoryEligibilityFailed: e.target.checked,
                })
              }
            />
            Confirmed mandatory eligibility failure (overrides weighted score & triggers Do Not Proceed)
          </label>
          {activeOpportunity.bidNoBid.mandatoryEligibilityFailed && (
            <input
              value={activeOpportunity.bidNoBid.eligibilityFailureReason}
              onChange={(e) =>
                updateBidNoBid({
                  ...activeOpportunity.bidNoBid,
                  eligibilityFailureReason: e.target.value,
                })
              }
              placeholder="Document the confirmed eligibility failure reason..."
              className="w-full text-xs px-3 py-1.5 rounded-md border border-red-300 dark:border-red-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          )}
        </div>

        {/* Editable factors table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3">Factor</th>
                <th className="py-2 px-3 w-44">Score (0–100)</th>
                <th className="py-2 px-3 w-24">Unknown</th>
                <th className="py-2 px-3 w-24">Weight</th>
                <th className="py-2 px-3 w-24 text-right">Contribution</th>
                <th className="py-2 pl-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {activeOpportunity.bidNoBid.factors.map((f) => {
                const evaluated = bidNoBid.factors.find((x) => x.key === f.key);
                return (
                  <tr key={f.key}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-white">
                      {f.label}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          disabled={f.score === null}
                          value={f.score ?? 0}
                          onChange={(e) =>
                            handleFactorChange(f.key, { score: Number(e.target.value) })
                          }
                          className="w-28"
                        />
                        <span className="font-mono tabular-nums w-8 text-right">
                          {f.score ?? '—'}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        aria-label={`Mark ${f.label} unknown`}
                        checked={f.score === null}
                        onChange={(e) =>
                          handleFactorChange(f.key, {
                            score: e.target.checked ? null : 60,
                          })
                        }
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={f.weight}
                        onChange={(e) =>
                          handleFactorChange(f.key, {
                            weight: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-16 font-mono text-xs px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {evaluated ? evaluated.contribution.toFixed(1) : '0.0'}
                    </td>
                    <td className="py-2.5 pl-3">
                      <input
                        value={f.notes}
                        onChange={(e) => handleFactorChange(f.key, { notes: e.target.value })}
                        className="w-full text-xs px-2 py-1 rounded border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 bg-transparent text-slate-600 dark:text-slate-300"
                        placeholder="Add factor rationale..."
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stage Execution Traces */}
      <div className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Observable AI & Governance Stage Traces
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Concise stage decisions and source references — never private reasoning or fabricated execution logs.
            </p>
          </div>
          <button
            onClick={() => navigate('/intake')}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Run New Intake
          </button>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
          {activeOpportunity.traces.length === 0 ? (
            <p className="py-4 text-slate-500">No execution traces recorded yet.</p>
          ) : (
            activeOpportunity.traces.map((tr) => (
              <div key={tr.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                    {tr.status === 'Warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                    <span>{tr.stage}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{tr.engine}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">{tr.summary}</p>
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                  {new Date(tr.timestamp).toLocaleDateString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
