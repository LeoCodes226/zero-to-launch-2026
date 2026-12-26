import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PRICING_TIERS = [
  {
    name: 'Starter',
    audience: 'For small NGOs & solo consultants',
    price: '$29',
    cadence: 'per month (hypothesis)',
    limits: 'Up to 3 active opportunities · 50 evidence records · Deterministic & basic extraction · CSV/MD exports',
  },
  {
    name: 'Professional',
    audience: 'For growing agencies & research labs',
    price: '$99',
    cadence: 'per month (hypothesis)',
    limits: 'Up to 15 active opportunities · 500 evidence records · AI drafting & compliance matrix · Bid/No-Bid scoring',
  },
  {
    name: 'Team',
    audience: 'For multi-practice bid desks',
    price: '$299',
    cadence: 'per month (hypothesis)',
    limits: 'Unlimited opportunities · Role approval gates · Shared evidence governance · Priority inference quotas',
  },
  {
    name: 'Enterprise',
    audience: 'For global consultancies & universities',
    price: 'Custom',
    cadence: 'annual contract (hypothesis)',
    limits: 'SSO/SAML · Regional data residency · Verified SharePoint/Drive connectors · Custom procurement rulebooks',
  },
];

const ARR_SCENARIO = [
  { year: 'Y1', accounts: 500, acv: 600, arrM: 0.3, label: '$300K' },
  { year: 'Y2', accounts: 3000, acv: 900, arrM: 2.7, label: '$2.7M' },
  { year: 'Y3', accounts: 10000, acv: 1200, arrM: 12.0, label: '$12M' },
  { year: 'Y4', accounts: 25000, acv: 1600, arrM: 40.0, label: '$40M' },
  { year: 'Y5', accounts: 50000, acv: 2000, arrM: 100.0, label: '$100M' },
];

export function BusinessPage() {
  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Illustrative Market Strategy · Not Actual Traction or Revenue Forecast
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
          Global Business & Scaling Strategy
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          BidAtlas AI targets organizations competing for complex grants, public tenders, and commercial RFPs worldwide—monetizing through product-led self-serve adoption that expands into governance-driven Team and Enterprise workspaces.
        </p>
      </div>

      {/* Go-to-Market & Differentiation */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Product-Led Growth Wedge
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            No-login interactive intake and instant compliance matrix demo lets bid managers verify value on a live solicitation excerpt before requesting budget approval.
          </p>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Competitive Differentiation
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Unlike generic AI writing tools that invent credentials, BidAtlas enforces source-linked requirements, mandatory blockers, and explicit [NEEDS VERIFIED EVIDENCE] placeholders.
          </p>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Channel & Expansion Motion
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Partnerships with grant-writing networks, tender aggregators, and university research offices feed recurring Team seats as evidence libraries compound retention.
          </p>
        </div>
      </div>

      {/* Pricing Hypotheses */}
      <section className="space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Proposed Pricing Hypotheses
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Early packaging hypotheses subject to willingness-to-pay validation with pilot customers.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 flex flex-col"
            >
              <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {tier.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
                {tier.audience}
              </div>
              <div className="font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {tier.price}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
                {tier.cadence}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-200 dark:border-slate-800">
                {tier.limits}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Illustrative 5-Year ARR Scenario */}
      <section className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Illustrative Five-Year ARR Scenario (Ambitious Hypothesis Only)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            These figures illustrate a long-term scaling hypothesis—not audited traction, guaranteed growth, or financial forecasts.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ARR_SCENARIO} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="M" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12, color: '#f8fafc' }} />
                <Bar dataKey="arrM" name="Illustrative ARR ($M)" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="lg:col-span-6 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <th className="py-2 pr-3">Year</th>
                  <th className="py-2 px-3 text-right">Accounts</th>
                  <th className="py-2 px-3 text-right">Avg. ACV</th>
                  <th className="py-2 pl-3 text-right">Scenario ARR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {ARR_SCENARIO.map((row) => (
                  <tr key={row.year}>
                    <td className="py-2 pr-3 font-semibold">{row.year}</td>
                    <td className="py-2 px-3 text-right">{row.accounts.toLocaleString()}</td>
                    <td className="py-2 px-3 text-right">${row.acv.toLocaleString()}</td>
                    <td className="py-2 pl-3 text-right font-semibold text-blue-700 dark:text-blue-400">{row.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Key Risks & Global Roadmap */}
      <div className="grid md:grid-cols-2 gap-6 text-xs">
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Core Commercial & Execution Risks
          </h3>
          <ul className="list-disc pl-4 space-y-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
            <li><strong className="text-slate-900 dark:text-slate-200">Inference cost discipline:</strong> Mitigated via lightweight extraction models and caching deterministic checks.</li>
            <li><strong className="text-slate-900 dark:text-slate-200">Procurement trust:</strong> Requires independent security audits before enterprise RFP adoption (none currently claimed).</li>
            <li><strong className="text-slate-900 dark:text-slate-200">Long enterprise cycles:</strong> Balanced by fast self-serve Starter/Pro adoption among SMEs and NGOs.</li>
            <li><strong className="text-slate-900 dark:text-slate-200">Competition:</strong> Differentiated through strict blocker overrides and source-passage auditability rather than prose wrappers.</li>
          </ul>
        </div>
        <div className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Global Expansion Roadmap
          </h3>
          <ul className="list-disc pl-4 space-y-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
            <li>Multilingual solicitation intake and regional tender templates (EU TED, UN, World Bank, APAC).</li>
            <li>Verified cloud persistence, RBAC, and SSO/SAML authentication for multi-team enterprises.</li>
            <li>Read-only connectors for Drive, SharePoint, and CRM opportunity pipelines.</li>
            <li>Country, currency, language metadata, and timezone controls (no claim of universal legal compliance).</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
