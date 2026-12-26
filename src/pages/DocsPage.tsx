export function DocsPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
          Architecture, Formulas, API Contracts & Limitations
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Technical Documentation
        </h2>
      </div>

      <section className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          1. System Architecture
        </h3>
        <p>
          BidAtlas AI separates UI presentation (<code className="font-mono">src/pages/</code>, <code className="font-mono">src/components/</code>), pure domain calculations (<code className="font-mono">src/domain/</code>), server-side AI orchestration (<code className="font-mono">server.ts</code>), client API wrappers with deterministic fallback (<code className="font-mono">src/services/aiClient.ts</code>), and versioned browser-local persistence (<code className="font-mono">src/services/storage.ts</code>).
        </p>
      </section>

      <section className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          2. Deterministic Readiness Formula
        </h3>
        <p>
          Weighted components sum to 100 points: Mandatory Compliance (35%), Overall Requirement Coverage (20%), Evidence Completeness (15%), Proposal Completion (15%), Review &amp; Approval Completion (10%), and Submission Checklist Completion (5%).
        </p>
        <pre className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] overflow-x-auto">
{`Compliant = 1.0 | Partial = 0.5 | Missing = 0.0 | Needs Review = 0.0
Excluded only when: status == "Not Applicable" && justification.length >= 5 && reviewed == true
Override: any unresolved mandatory req or confirmed eligibility failure
  -> Missing mandatory  => "Submission Blocked"
  -> Partial/Review     => "Mandatory Review Required"`}
        </pre>
        <p>
          Empty denominators return <code className="font-mono">null</code> and flag <code className="font-mono">insufficientInformation</code> instead of dividing by zero. Readiness never represents probability of winning.
        </p>
      </section>

      <section className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          3. Server API Contracts
        </h3>
        <ul className="space-y-2 font-mono text-[11px]">
          <li><strong>GET /api/health</strong> — Returns server status and boolean <code className="font-mono">geminiConfigured</code> (never exposes secret values).</li>
          <li><strong>POST /api/ai/extract</strong> — Zod-validated solicitation extraction via <code className="font-mono">@google/genai</code> Interactions API (<code className="font-mono">gemini-helium</code>, <code className="font-mono">store: false</code>) with structured JSON schema output and untrusted-input wrapping. Returns 503 when unconfigured so the client transparently runs deterministic extraction.</li>
          <li><strong>POST /api/ai/draft</strong> — Evidence-grounded proposal section drafting citing requirement and evidence IDs and inserting <code className="font-mono">[NEEDS VERIFIED EVIDENCE]</code> for gaps.</li>
          <li><strong>POST /api/ai/match</strong> — Optional semantic evidence ranking with rationales.</li>
        </ul>
      </section>

      <section className="p-6 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          4. Local Development, Testing & Limitations
        </h3>
        <pre className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] overflow-x-auto">
{`npm install
npm run dev     # Express + Vite dev server on http://localhost:3000
npm run test    # Deterministic domain unit tests (tsx --test tests/domain.test.ts)
npm run lint    # TypeScript type-checking (tsc --noEmit)
npm run build   # Production Vite bundle`}
        </pre>
        <p>
          <strong>Known limitations:</strong> Workspace data persists in browser <code className="font-mono">localStorage</code> (no multi-user cloud database or auth). Basic PDF text extraction handles uncompressed text-layer PDFs only; scanned PDFs require copy-paste text.
        </p>
      </section>
    </div>
  );
}
