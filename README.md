# BidAtlas AI

**From Opportunity to Submission. With Confidence.**

BidAtlas AI is a global proposal intelligence operating system for SMEs, NGOs, universities, consulting firms, research institutions, and enterprises responding to grants, RFPs, tenders, and commercial bids.

## Core Workflow

`Document Intake → Requirement Extraction → Compliance Matrix → Evidence Matching → Proposal Generation → Readiness Scoring → Collaboration → Submission Package`

## Public Routes (No Login Required)

| Route | Purpose |
| --- | --- |
| `/` | Landing page & interactive workflow preview |
| `/demo`, `/dashboard` | Executive dashboard with live readiness & pipeline filters |
| `/opportunities` | Multi-opportunity pipeline & creation |
| `/intake` | Document upload (TXT/text-PDF), paste, sample & extraction |
| `/requirements` | Structured requirements with verbatim source passages |
| `/compliance` | Source-linked compliance matrix, evidence linking & CSV export |
| `/knowledge` | Evidence library with expiration flags & relevance matching |
| `/proposals` | 12-section evidence-grounded proposal editor & revisions |
| `/review` | Deterministic readiness breakdown, Bid/No-Bid & stage traces |
| `/collaboration` | Kanban task board & 5-role approval gates |
| `/submissions` | Deadline countdown, checklist & 7 working export formats |
| `/analytics` | Portfolio analytics charts derived from workspace records |
| `/features` | 12 numbered judge-testable feature claims + separate roadmap |
| `/business` | Global business strategy, pricing hypotheses & illustrative ARR |
| `/docs` | Technical documentation & API contracts |
| `/admin-demo` | Read-only local audit & live `/api/health` AI status |
| `/privacy` | Local persistence disclosure, AI guardrails & disclaimers |

## Architecture

- **Frontend:** React 19, TypeScript, Tailwind CSS v4 (`@custom-variant dark`), Recharts, Lucide icons.
- **Backend:** Express (`server.ts`) mounting Vite middlewares in dev and serving `dist/` with SPA fallback in production.
- **AI Integration:** Server-side `@google/genai` Interactions API (`gemini-helium`, `store: false`) with Zod schema validation and untrusted-input wrapping. When `GEMINI_API_KEY` is unconfigured or unavailable, the app transparently uses deterministic local extraction, matching, and drafting.
- **Persistence:** Versioned browser `localStorage` (`bidatlas_ai_workspace_v1`) with one-click Demo Reset. No login or external database blocks access.

## Local Development

```bash
npm install
npm run dev     # Starts Express + Vite on http://localhost:3000
npm run test    # Runs domain unit tests (tsx --test tests/domain.test.ts)
npm run lint    # TypeScript type-checking (tsc --noEmit)
npm run build   # Builds production bundle into dist/
```

## Security & Disclaimers

- Environment secrets stay strictly server-side (`GEMINI_API_KEY` in `.env`, never exposed to browser).
- Uploaded documents are wrapped inside `<untrusted_document>` tags and screened for embedded instruction patterns.
- All pre-seeded opportunities and organization profiles are clearly labeled **synthetic demo records**.
- Readiness scores measure internal preparedness and do **not** represent probability of winning.
- This demo application does **not** claim SOC 2, ISO 27001, HIPAA, or GDPR certification.
