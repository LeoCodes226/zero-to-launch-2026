export interface FeatureClaim {
  number: string;
  title: string;
  route: string;
  summary: string;
  verificationSteps: string[];
  expectedResult: string;
  limitations: string;
}

export interface RoadmapItem {
  title: string;
  phase: string;
  description: string;
}

export const NUMBERED_FEATURES: FeatureClaim[] = [
  {
    number: '01',
    title: 'Document Intake',
    route: '/intake',
    summary:
      'Accepts TXT uploads, browser-validated PDF files (plain-text fallback warning), pasted solicitation text, and pre-loaded sample documents with validation and prompt-injection flagging.',
    verificationSteps: [
      'Navigate to /intake.',
      'Select a sample document or paste solicitation text containing "must" and "required" clauses.',
      'Click "Extract Requirements".',
    ],
    expectedResult:
      'Document preview updates, untrusted-input checks run, and extracted metadata and requirements are stored on the active opportunity.',
    limitations:
      'Client-side PDF parsing extracts readable text where embedded; scanned/image-only PDFs require pasted text.',
  },
  {
    number: '02',
    title: 'Structured Requirement Extraction',
    route: '/requirements',
    summary:
      'Extracts title, issuer, reference, currency, budget, deadline, timezone, evaluation weights, mandatory vs. preferred clauses, and exact verbatim source passages. Uses server-side Gemini when configured or deterministic fallback.',
    verificationSteps: [
      'Open /requirements.',
      'Inspect mandatory flags, source references, and ambiguity flags.',
      'Add a new requirement, edit one inline, and verify status filters.',
    ],
    expectedResult:
      'Each requirement preserves a stable ID, verbatim passage, category, owner, and verification state across page reloads.',
    limitations:
      'Deterministic fallback relies on keyword cues and explicit section headers; subtle legal obligations still require human review.',
  },
  {
    number: '03',
    title: 'Source-Linked Compliance Matrix',
    route: '/compliance',
    summary:
      'Interactive matrix linking every requirement to evidence records, proposal sections, owner, risk, and reviewer notes. Mandatory N/A exclusions require written justification and review confirmation.',
    verificationSteps: [
      'Open /compliance.',
      'Expand a mandatory requirement to inspect its verbatim source passage.',
      'Change a status from Missing to Compliant and observe the header readiness score update.',
    ],
    expectedResult:
      'Readiness score, mandatory blocker indicators, and CSV export immediately reflect matrix updates.',
    limitations:
      'Status changes are human-attested in browser-local storage without cryptographic signatures.',
  },
  {
    number: '04',
    title: 'Evidence Library and Matching',
    route: '/knowledge',
    summary:
      'Searchable repository of organizational profiles, projects, certifications, policies, and financials with expiration flagging and keyword/category relevance matching explanations.',
    verificationSteps: [
      'Open /knowledge.',
      'Filter to see the flagged expired certification.',
      'Run matching against a requirement and link a verified record.',
    ],
    expectedResult:
      'Relevance scores and rationale appear for each match, and expired or unverified records are clearly flagged.',
    limitations:
      'Semantic matching uses deterministic lexical/category scoring unless server-side Gemini matching is available.',
  },
  {
    number: '05',
    title: 'Evidence-Grounded Proposal Drafting',
    route: '/proposals',
    summary:
      'Editable 12-section proposal workspace that drafts individual sections or full drafts grounded in linked requirements and evidence IDs, inserting [NEEDS VERIFIED EVIDENCE] for gaps.',
    verificationSteps: [
      'Open /proposals.',
      'Select any section and click "Generate Draft".',
      'Edit text, save revision, and switch between sections to inspect requirement coverage.',
    ],
    expectedResult:
      'Generated content cites actual REQ and EVD identifiers, tracks revision history, and preserves edits in localStorage.',
    limitations:
      'Drafts require human legal, technical, and financial review before external submission.',
  },
  {
    number: '06',
    title: 'Dynamic Readiness Scoring',
    route: '/review',
    summary:
      'Deterministic 0–100 weighted formula (35% Mandatory, 20% Overall, 15% Evidence, 15% Proposal, 10% Approvals, 5% Checklist) with safe denominator handling and immediate recalculation.',
    verificationSteps: [
      'Open /review.',
      'Record the current weighted score breakdown.',
      'Toggle a checklist item or approval gate and return to /review.',
    ],
    expectedResult:
      'Weighted component totals update instantly and categorize the opportunity accurately without implying win probability.',
    limitations:
      'Scores evaluate internal completeness only; buyer scoring and competitor quality are outside the model.',
  },
  {
    number: '07',
    title: 'Mandatory Compliance Blocker Detection',
    route: '/compliance',
    summary:
      'Unresolved mandatory requirements or confirmed eligibility failures override the numeric readiness score and trigger Submission Blocked or Mandatory Review Required status.',
    verificationSteps: [
      'Select the Smart City RFP (which begins with a missing mandatory requirement).',
      'Observe the Submission Blocked banner even when partial points accumulate.',
      'Resolve the missing mandatory item to watch the blocker clear.',
    ],
    expectedResult:
      'Full compliance and Ready for Submission status cannot be displayed while any mandatory requirement remains Missing.',
    limitations:
      'Depends on accurate human verification of which extracted clauses are truly mandatory.',
  },
  {
    number: '08',
    title: 'Bid / No-Bid Intelligence',
    route: '/review',
    summary:
      'Configurable 7-factor pursuit evaluator with editable scores, weights, Unknown input confidence penalties, and mandatory eligibility failure override.',
    verificationSteps: [
      'Open /review and scroll to Bid / No-Bid Intelligence.',
      'Adjust factor weights or mark a factor Unknown.',
      'Toggle "Mandatory eligibility failure confirmed" to verify the Do Not Proceed override.',
    ],
    expectedResult:
      'Confidence percentage, factor contributions, and recommendation update immediately.',
    limitations:
      'Factor ratings rely on team judgment; weights are configurable organizational heuristics.',
  },
  {
    number: '09',
    title: 'Task and Approval Workflow',
    route: '/collaboration',
    summary:
      'Kanban task board (To Do, In Progress, Review, Done) with owner assignment, priorities, due dates, comments, and 5-role approval gates synchronized to readiness scoring.',
    verificationSteps: [
      'Open /collaboration.',
      'Move a task across columns and post a comment.',
      'Approve a pending reviewer gate and verify the Readiness Review score rises.',
    ],
    expectedResult:
      'Approval gates add up to 10 weighted readiness points immediately when approved.',
    limitations:
      'Simulated single-browser workspace collaboration; no real-time multi-user WebSocket sync.',
  },
  {
    number: '10',
    title: 'Submission Checklist and Deadlines',
    route: '/submissions',
    summary:
      'Submission control center with live deadline countdown and timezone display, blocker checklist, required attachments, and explicit confirmation for Manually Submitted status.',
    verificationSteps: [
      'Open /submissions.',
      'Check off required items.',
      'Confirm that automatic external submission is prohibited and manual status requires explicit confirmation.',
    ],
    expectedResult:
      'Checklist percentage contributes 5 weighted points to readiness and blocks Ready state if mandatory gaps remain.',
    limitations:
      'Does not connect to or submit directly into external government/grant portals.',
  },
  {
    number: '11',
    title: 'Functional Proposal and Compliance Export',
    route: '/submissions',
    summary:
      'Generates working downloads directly in the browser: Compliance Matrix CSV, Evidence Index CSV, Proposal Draft Markdown, Readiness Report Markdown, Checklist Markdown, JSON package, and printable HTML (Print to PDF).',
    verificationSteps: [
      'Open /submissions (or /compliance for matrix CSV).',
      'Click any download button.',
      'Open the downloaded file to verify real workspace records are included.',
    ],
    expectedResult:
      'Files download immediately with current edits, evidence links, and readiness breakdowns.',
    limitations:
      'PDF output uses browser print-to-PDF via printable HTML rather than a server-side headless PDF renderer.',
  },
  {
    number: '12',
    title: 'Persistent Multi-Opportunity Demo',
    route: '/opportunities',
    summary:
      'Includes three synthetic global opportunities (Smart City RFP, Climate Resilience Grant, Digital Health Tender), workspace switching, editing, localStorage persistence across reloads, and one-click Demo Reset.',
    verificationSteps: [
      'Switch opportunities from the sidebar selector.',
      'Edit a requirement or proposal section, then refresh the browser on a nested route (e.g., /compliance).',
      'Use "Reset Demo Data" in the sidebar to restore clean defaults.',
    ],
    expectedResult:
      'All edits survive refresh on nested routes, and reset restores all three synthetic opportunities cleanly.',
    limitations:
      'Stored strictly in browser localStorage; clearing browser data or switching devices does not sync state.',
  },
];

export const ROADMAP_ITEMS: RoadmapItem[] = [
  {
    title: 'Authenticated Cloud Persistence & RBAC',
    phase: 'Planned (P2)',
    description:
      'Organization-scoped database storage, row-level access controls, and real-time multi-user editing across global bid teams.',
  },
  {
    title: 'OCR & Multi-Document PDF Table Extraction',
    phase: 'Planned (P2)',
    description:
      'Server-side document ingestion for scanned PDFs, pricing spreadsheets, and multi-volume solicitation addenda with verified page citations.',
  },
  {
    title: 'Enterprise SSO & Verified Document Connectors',
    phase: 'Planned (P2)',
    description:
      'SAML/OIDC sign-on and read-only connectors for SharePoint, Google Drive, and procurement tender feeds.',
  },
  {
    title: 'Multilingual Tender Processing & Regional Adaptation',
    phase: 'Planned (P2)',
    description:
      'Native EU/UN/MENA/APAC procurement terminology templates, bilingual drafting, and jurisdiction-specific review checklists.',
  },
];
