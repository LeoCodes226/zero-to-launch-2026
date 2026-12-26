import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { daysUntil, formatMoney, ReadinessStatusText } from '../components/StatusText.tsx';

export function DashboardPage() {
  const { state, activeOpportunity, readiness, allReadiness, navigate, setActiveOpportunity } =
    useWorkspace();
  const [filterType, setFilterType] = useState('All');
  const [filterCountry, setFilterCountry] = useState('All');
  const [filterStage, setFilterStage] = useState('All');

  const countries = useMemo(
    () => ['All', ...Array.from(new Set(state.opportunities.map((o) => o.country)))],
    [state.opportunities]
  );

  const filteredOpps = useMemo(() => {
    return state.opportunities.filter((o) => {
      if (filterType !== 'All' && o.type !== filterType) return false;
      if (filterCountry !== 'All' && o.country !== filterCountry) return false;
      if (filterStage !== 'All' && o.stage !== filterStage) return false;
      return true;
    });
  }, [state.opportunities, filterType, filterCountry, filterStage]);

  const metrics = useMemo(() => {
    const knownBudgets = filteredOpps.filter((o) => o.budget !== null);
    const unknownBudgetCount = filteredOpps.length - knownBudgets.length;
    const avgReadiness =
      filteredOpps.length > 0
        ? Math.round(
            filteredOpps.reduce((sum, o) => sum + (allReadiness[o.id]?.score ?? 0), 0) /
              filteredOpps.length
          )
        : 0;
    const totalMandatoryGaps = filteredOpps.reduce(
      (sum, o) => sum + (allReadiness[o.id]?.unresolvedMandatoryCount ?? 0),
      0
    );
    const totalPendingApprovals = filteredOpps.reduce(
      (sum, o) => sum + (allReadiness[o.id]?.pendingApprovalsCount ?? 0),
      0
    );
    const completedSections = filteredOpps.reduce(
      (sum, o) => sum + o.proposalSections.filter((s) => s.status === 'Approved').length,
      0
    );
    const totalSections = filteredOpps.reduce((sum, o) => sum + o.proposalSections.length, 0);
    const soonestDeadline = filteredOpps
      .map((o) => ({ opp: o, days: daysUntil(o.deadline) }))
      .filter((x): x is { opp: typeof x.opp; days: number } => x.days !== null)
      .sort((a, b) => a.days - b.days)[0];

    // Group known values honestly by currency (no fabricated FX conversion)
    const byCurrency = new Map<string, number>();
    for (const opp of knownBudgets) {
      byCurrency.set(opp.currency, (byCurrency.get(opp.currency) ?? 0) + (opp.budget ?? 0));
    }

    return {
      activeCount: filteredOpps.length,
      knownBudgetsCount: knownBudgets.length,
      unknownBudgetCount,
      byCurrency: Array.from(byCurrency.entries()),
      avgReadiness,
      totalMandatoryGaps,
      totalPendingApprovals,
      completedSections,
      totalSections,
      soonestDeadline,
    };
  }, [filteredOpps, allReadiness]);

  const readinessChartData = filteredOpps.map((o) => ({
    name: o.code,
    title: o.title,
    score: allReadiness[o.id]?.score ?? 0,
    blocked: allReadiness[o.id]?.override === 'Submission Blocked',
  }));

  const complianceCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Compliant: 0,
      Partial: 0,
      Missing: 0,
      'Needs Review': 0,
      'Not Applicable': 0,
    };
    for (const r of activeOpportunity.requirements) {
      counts[r.complianceStatus] = (counts[r.complianceStatus] ?? 0) + 1;
    }
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [activeOpportunity.requirements]);

  const statusColor: Record<string, string> = {
    Compliant: '#059669',
    Partial: '#d97706',
    Missing: '#dc2626',
    'Needs Review': '#2563eb',
    'Not Applicable': '#64748b',
  };

  return (
    <div className="space-y-8">
      {/* Header & filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Portfolio Overview · Synthetic Workspace Data
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Executive Readiness Dashboard
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-2 text-slate-800 dark:text-slate-100"
          >
            <option value="All">All Types</option>
            <option value="RFP">RFP</option>
            <option value="Grant">Grant</option>
            <option value="Tender">Tender</option>
            <option value="Commercial Bid">Commercial Bid</option>
          </select>
          <select
            aria-label="Filter by country"
            value={filterCountry}
            onChange={(e) => setFilterCountry(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-2 text-slate-800 dark:text-slate-100"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Countries' : c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by stage"
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-2 text-slate-800 dark:text-slate-100"
          >
            <option value="All">All Stages</option>
            <option value="Qualification">Qualification</option>
            <option value="Analysis">Analysis</option>
            <option value="Drafting">Drafting</option>
            <option value="Review">Review</option>
            <option value="Submitted">Submitted</option>
          </select>
        </div>
      </div>

      {/* KPI strip (single-elevation, hairline dividers, tabular nums) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Opportunities</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {metrics.activeCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {metrics.soonestDeadline
              ? `Next due: ${metrics.soonestDeadline.days}d (${metrics.soonestDeadline.opp.code})`
              : 'No deadlines scheduled'}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Known Pipeline Value</div>
          <div className="font-mono text-lg font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums leading-snug">
            {metrics.byCurrency.length > 0
              ? metrics.byCurrency.map(([cur, val]) => formatMoney(val, cur)).join(' · ')
              : 'Unknown'}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {metrics.unknownBudgetCount > 0
              ? `${metrics.unknownBudgetCount} opportunity budget(s) Unknown`
              : 'All filtered budgets stated'}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Average Readiness</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {metrics.avgReadiness}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {metrics.completedSections}/{metrics.totalSections} proposal sections approved
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Mandatory Gaps</div>
          <div className={`font-mono text-2xl font-semibold mt-1.5 tabular-nums ${metrics.totalMandatoryGaps > 0 ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {metrics.totalMandatoryGaps}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {metrics.totalPendingApprovals} pending approval gate(s)
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Readiness Score Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Red bars indicate mandatory blocker override active
              </p>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Analytics
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={readinessChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {readinessChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.blocked ? '#dc2626' : '#2563eb'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Compliance Distribution — {activeOpportunity.code}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeOpportunity.requirements.length} total requirements tracked
              </p>
            </div>
            <button
              onClick={() => navigate('/compliance')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open Matrix
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complianceCounts} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {complianceCounts.map((entry) => (
                    <Cell key={entry.status} fill={statusColor[entry.status] || '#2563eb'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Active Opportunity Snapshot & Prioritized Actions */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Prioritized Actions ({activeOpportunity.code})
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {readiness.prioritizedActions.length} open item(s)
            </span>
          </div>
          {readiness.prioritizedActions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              All mandatory gates, evidence records, and approvals appear clear.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {readiness.prioritizedActions.map((act) => (
                <div
                  key={act.id}
                  className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/40"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {act.severity === 'Critical' ? (
                        <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                          <ShieldAlert className="w-3.5 h-3.5" /> Critical
                        </span>
                      ) : act.severity === 'High' ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="w-3.5 h-3.5" /> High
                        </span>
                      ) : (
                        <span className="text-blue-700 dark:text-blue-400">Medium</span>
                      )}
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-900 dark:text-white truncate">{act.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{act.detail}</p>
                  </div>
                  <button
                    onClick={() => navigate(act.route)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Pipeline Opportunities
            </h3>
            <button
              onClick={() => navigate('/intake')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              + New Intake
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredOpps.map((opp) => {
              const r = allReadiness[opp.id];
              const isSelected = opp.id === activeOpportunity.id;
              return (
                <button
                  key={opp.id}
                  onClick={() => setActiveOpportunity(opp.id)}
                  className={`w-full px-5 py-3.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/60 dark:bg-blue-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {opp.code} · {opp.referenceId}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                      {r.score}/100
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {opp.title}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <ReadinessStatusText effectiveStatus={r.effectiveStatus} />
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {opp.country} · {formatMoney(opp.budget, opp.currency)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Honest disclaimer */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Readiness scores reflect internal completeness and mandatory blocker checks across synthetic demo records. They do not estimate probability of winning, and BidAtlas AI never fabricates historical revenue or win rates.
      </p>
    </div>
  );
}
