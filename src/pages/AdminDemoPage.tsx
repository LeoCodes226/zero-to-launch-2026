import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { NUMBERED_FEATURES } from '../domain/features.ts';

export function AdminDemoPage() {
  const { state, health, allReadiness } = useWorkspace();

  const totalRequirements = state.opportunities.reduce(
    (sum, o) => sum + o.requirements.length,
    0
  );
  const blockedCount = state.opportunities.filter(
    (o) => allReadiness[o.id]?.override === 'Submission Blocked'
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Public Read-Only Console · Distinguishes Real Local State from Operational Telemetry
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Admin Demo Overview
        </h2>
      </div>

      {/* Real local state metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Opportunities (Local)</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {state.opportunities.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{blockedCount} currently blocked</div>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Requirements (Local)</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {totalRequirements}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{state.evidenceLibrary.length} evidence records</div>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Server AI Status</div>
          <div className={`font-display text-sm font-semibold mt-2 ${health.geminiConfigured ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
            {health.geminiConfigured ? `Configured (${health.model})` : 'Fallback Mode (No Key)'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Live probe from /api/health</div>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Published Features</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {NUMBERED_FEATURES.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">No-login testable catalog</div>
        </div>
      </div>

      {/* Audit History */}
      <div className="rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Local Workspace Audit History ({state.auditLog.length} events)
          </h3>
          <span className="text-[11px] text-slate-500">Real browser actions & seeded entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-[11px] text-slate-500">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Entity</th>
                <th className="py-2.5 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {state.auditLog.slice(0, 20).map((evt) => (
                <tr key={evt.id}>
                  <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                    {new Date(evt.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{evt.actor}</td>
                  <td className="py-2.5 px-3 font-medium whitespace-nowrap">{evt.action}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">{evt.entity}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{evt.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synthetic operational metrics note */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        This read-only demo view reflects actual browser-local workspace actions and live <code className="font-mono">/api/health</code> status. No multi-tenant server logs, uptime guarantees, or production customer metrics are fabricated.
      </p>
    </div>
  );
}
