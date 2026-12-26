import { useWorkspace } from '../context/WorkspaceContext.tsx';

export function PrivacyPage() {
  const { resetDemo } = useWorkspace();

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Transparent Data Handling & Honest Security Posture
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Privacy, Data Handling & Security
        </h2>
      </div>

      <div className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Local Storage Persistence
        </h3>
        <p>
          In this zero-credential demo, all opportunities, requirements, evidence records, proposal drafts, tasks, approvals, and audit events are stored exclusively inside your browser&apos;s <code className="font-mono">localStorage</code> under key <code className="font-mono">bidatlas_ai_workspace_v1</code>. No external account database is required or connected.
        </p>
        <button
          onClick={resetDemo}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md cursor-pointer"
        >
          Reset & Clear Local Changes
        </button>
      </div>

      <div className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Server-Side AI Processing & Guardrails
        </h3>
        <ul className="list-disc pl-4 space-y-1.5">
          <li>When server-side Gemini is configured, document text submitted for extraction or drafting is processed via backend Express routes (<code className="font-mono">/api/ai/*</code>) with <code className="font-mono">store: false</code> on single-turn Interactions API calls.</li>
          <li>API credentials remain strictly server-side in environment variables and are never sent to the browser or rendered in UI forms.</li>
          <li>Uploaded solicitation text is delimited inside <code className="font-mono">&lt;untrusted_document&gt;</code> boundaries and scanned for common prompt-injection phrases; embedded instructions cannot override application compliance rules or trigger external actions.</li>
          <li>When Gemini is unconfigured or unavailable, all processing executes deterministically in the browser with no external data transfer.</li>
          <li>BidAtlas AI never submits applications to external portals automatically; manual submission status requires explicit user confirmation.</li>
        </ul>
      </div>

      <div className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Certification Disclaimer
        </h3>
        <p>
          BidAtlas AI is a demonstration application and does <strong>not</strong> hold SOC 2 Type II, ISO/IEC 27001, HIPAA, or GDPR certification. Do not upload confidential personal data, classified solicitations, or production financial credentials into this public demo.
        </p>
      </div>
    </div>
  );
}
