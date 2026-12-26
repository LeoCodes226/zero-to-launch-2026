import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';

export function AnalyticsPage() {
  const { state, allReadiness } = useWorkspace();

  const comparisonData = useMemo(() => {
    return state.opportunities.map((opp) => {
      const r = allReadiness[opp.id];
      const evComp = r.components.find((c) => c.key === 'evidenceCompleteness');
      return {
        name: opp.code,
        readiness: r.score,
        evidencePct: evComp?.rawRatio !== null && evComp?.rawRatio !== undefined ? Math.round(evComp.rawRatio * 100) : 0,
      };
    });
  }, [state.opportunities, allReadiness]);

  const complianceStacked = useMemo(() => {
    return state.opportunities.map((opp) => {
      const counts = {
        name: opp.code,
        Compliant: 0,
        Partial: 0,
        Missing: 0,
        'Needs Review': 0,
      };
      for (const req of opp.requirements) {
        if (req.complianceStatus === 'Compliant') counts.Compliant++;
        else if (req.complianceStatus === 'Partial') counts.Partial++;
        else if (req.complianceStatus === 'Missing') counts.Missing++;
        else if (req.complianceStatus === 'Needs Review') counts['Needs Review']++;
      }
      return counts;
    });
  }, [state.opportunities]);

  const taskData = useMemo(() => {
    const stages = ['To Do', 'In Progress', 'Review', 'Done'];
    return stages.map((stage) => ({
      stage,
      count: state.opportunities.reduce(
        (sum, opp) => sum + opp.tasks.filter((t) => t.stage === stage).length,
        0
      ),
    }));
  }, [state.opportunities]);

  const pipelineByType = useMemo(() => {
    const map = new Map<string, number>();
    for (const opp of state.opportunities) {
      map.set(opp.type, (map.get(opp.type) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([type, count]) => ({ type, count }));
  }, [state.opportunities]);

  const insights = useMemo(() => {
    const items: string[] = [];
    const blocked = state.opportunities.filter(
      (o) => allReadiness[o.id]?.override === 'Submission Blocked'
    );
    if (blocked.length > 0) {
      items.push(
        `${blocked.length} of ${state.opportunities.length} opportunities are currently Submission Blocked (${blocked.map((b) => b.code).join(', ')}).`
      );
    }
    const unknownBudgets = state.opportunities.filter((o) => o.budget === null);
    if (unknownBudgets.length > 0) {
      items.push(
        `${unknownBudgets.length} opportunity has an Unknown budget ceiling (${unknownBudgets.map((u) => u.code).join(', ')}); excluded from monetary totals rather than treated as 0.`
      );
    }
    const unverifiedEv = state.evidenceLibrary.filter(
      (e) => e.verificationStatus !== 'Verified'
    ).length;
    if (unverifiedEv > 0) {
      items.push(
        `${unverifiedEv} evidence record(s) in the library are unverified and do not count toward verified evidence coverage.`
      );
    }
    return items;
  }, [state.opportunities, state.evidenceLibrary, allReadiness]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Calculated Strictly from Workspace Records · No Fabricated Historical Wins or Revenue
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Portfolio Analytics
        </h2>
      </div>

      {/* Derived insights */}
      <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Actionable Portfolio Findings
        </h3>
        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
          {insights.map((ins, i) => (
            <li key={i}>{ins}</li>
          ))}
        </ul>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Readiness Score vs. Verified Evidence Coverage (%)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12, color: '#f8fafc' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="readiness" name="Readiness" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="evidencePct" name="Verified Evidence %" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Requirement Compliance Distribution
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complianceStacked} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12, color: '#f8fafc' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Compliant" stackId="a" fill="#059669" />
                <Bar dataKey="Partial" stackId="a" fill="#d97706" />
                <Bar dataKey="Needs Review" stackId="a" fill="#2563eb" />
                <Bar dataKey="Missing" stackId="a" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Portfolio Task Completion by Stage
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="stage" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12, color: '#f8fafc' }} />
                <Bar dataKey="count" fill="#475569" radius={[4, 4, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Opportunities by Solicitation Type
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineByType} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12, color: '#f8fafc' }} />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
