import { deterministicExtract, type ExtractionResult } from '../domain/extractor.ts';
import { deterministicDraftSection } from '../domain/drafting.ts';
import { matchEvidenceToRequirement, type EvidenceMatchResult } from '../domain/matching.ts';
import type {
  EvidenceRecord,
  Opportunity,
  OrganizationProfile,
  ProposalSection,
  Requirement,
} from '../domain/types.ts';

export interface ServerHealth {
  status: string;
  geminiConfigured: boolean;
  model: string | null;
  checkedAt: string;
}

export async function fetchServerHealth(): Promise<ServerHealth> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      status: data.status || 'ok',
      geminiConfigured: Boolean(data.geminiConfigured),
      model: data.model || null,
      checkedAt: data.timestamp || new Date().toISOString(),
    };
  } catch {
    return {
      status: 'offline',
      geminiConfigured: false,
      model: null,
      checkedAt: new Date().toISOString(),
    };
  }
}

export async function extractDocumentIntelligence(
  documentTitle: string,
  documentText: string
): Promise<{ result: ExtractionResult; fallbackReason?: string; durationMs: number }> {
  const start = performance.now();
  try {
    const res = await fetch('/api/ai/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentTitle, documentText }),
    });
    if (res.ok) {
      const payload = await res.json();
      const data = payload.data;
      const requirements: Requirement[] = (data.requirements || []).map(
        (r: Record<string, unknown>, idx: number) => ({
          id: `AI-${String(idx + 1).padStart(3, '0')}`,
          title: String(r.title || `Requirement ${idx + 1}`),
          description: String(r.description || ''),
          category: (r.category as Requirement['category']) || 'Mandatory',
          mandatory: Boolean(r.mandatory),
          sourceReference: String(r.sourceReference || 'Uploaded text'),
          sourcePassage: String(r.sourcePassage || r.description || ''),
          confidence: typeof r.confidence === 'number' ? r.confidence : 0.8,
          verificationStatus: r.ambiguityFlag ? 'Flagged' : 'Needs Review',
          owner:
            r.category === 'Financial'
              ? 'Finance Reviewer'
              : r.category === 'Technical' || r.category === 'Security'
                ? 'Technical Lead'
                : 'Compliance Reviewer',
          complianceStatus: 'Needs Review',
          evidenceIds: [],
          proposalSectionId: null,
          risk: r.mandatory ? (r.ambiguityFlag ? 'Critical' : 'High') : 'Medium',
          reviewerNotes: '',
          ambiguityFlag: Boolean(r.ambiguityFlag),
          ambiguityNote: r.ambiguityNote ? String(r.ambiguityNote) : undefined,
          evaluationWeight: typeof r.evaluationWeight === 'number' ? r.evaluationWeight : undefined,
        })
      );

      return {
        durationMs: payload.durationMs || Math.round(performance.now() - start),
        result: {
          mode: 'gemini',
          model: payload.model || 'gemini-helium',
          metadata: {
            ...data.metadata,
            evaluationCriteria: (data.metadata?.evaluationCriteria || []).map(
              (c: { criterion: string; weight: number | null; notes: string }, i: number) => ({
                id: `EC-AI-${String(i + 1).padStart(2, '0')}`,
                ...c,
              })
            ),
          },
          requirements,
          warnings: data.warnings || [],
          injectionWarnings: deterministicExtract(documentTitle, documentText).injectionWarnings,
        },
      };
    }

    const errJson = await res.json().catch(() => ({}));
    const fallbackReason =
      errJson.error === 'GEMINI_NOT_CONFIGURED'
        ? 'Gemini API key not configured on server — used deterministic local extractor.'
        : `Gemini endpoint returned ${res.status} (${errJson.message || errJson.error || 'upstream error'}) — used deterministic local extractor.`;

    return {
      durationMs: Math.round(performance.now() - start),
      result: deterministicExtract(documentTitle, documentText),
      fallbackReason,
    };
  } catch {
    return {
      durationMs: Math.round(performance.now() - start),
      result: deterministicExtract(documentTitle, documentText),
      fallbackReason: 'Network error contacting /api/ai/extract — used deterministic local extractor.',
    };
  }
}

export async function draftProposalSection(
  section: ProposalSection,
  opportunity: Opportunity,
  organization: OrganizationProfile,
  evidenceLibrary: EvidenceRecord[],
  additionalContext?: string
): Promise<{ content: string; mode: 'gemini' | 'deterministic'; model?: string; fallbackReason?: string; durationMs: number }> {
  const start = performance.now();
  try {
    const linkedReqs = opportunity.requirements.filter(
      (r) => r.proposalSectionId === section.id || section.linkedRequirementIds.includes(r.id)
    );
    const reqsToSend = linkedReqs.length > 0 ? linkedReqs : opportunity.requirements.slice(0, 12);
    const evIds = new Set<string>([
      ...section.linkedEvidenceIds,
      ...reqsToSend.flatMap((r) => r.evidenceIds),
    ]);
    const relevantEvidence = evidenceLibrary.filter((e) => evIds.has(e.id));

    const res = await fetch('/api/ai/draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityTitle: opportunity.title,
        issuer: opportunity.issuer,
        sectionTitle: section.title,
        organizationName: organization.name,
        organizationSummary: organization.summary,
        requirements: reqsToSend.map((r) => ({
          id: r.id,
          description: r.description,
          category: r.category,
          mandatory: r.mandatory,
          complianceStatus: r.complianceStatus,
        })),
        evidence: relevantEvidence.map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          description: e.description,
          verificationStatus: e.verificationStatus,
        })),
        additionalContext,
      }),
    });

    if (res.ok) {
      const payload = await res.json();
      return {
        content: payload.content,
        mode: 'gemini',
        model: payload.model,
        durationMs: payload.durationMs || Math.round(performance.now() - start),
      };
    }

    const errJson = await res.json().catch(() => ({}));
    return {
      content: deterministicDraftSection(section, opportunity, organization, evidenceLibrary),
      mode: 'deterministic',
      fallbackReason:
        errJson.error === 'GEMINI_NOT_CONFIGURED'
          ? 'Gemini API key not configured — drafted deterministically from workspace records.'
          : `Gemini unavailable (${res.status}) — drafted deterministically from workspace records.`,
      durationMs: Math.round(performance.now() - start),
    };
  } catch {
    return {
      content: deterministicDraftSection(section, opportunity, organization, evidenceLibrary),
      mode: 'deterministic',
      fallbackReason: 'Network error contacting /api/ai/draft — drafted deterministically.',
      durationMs: Math.round(performance.now() - start),
    };
  }
}

export async function matchEvidenceSmart(
  requirement: Requirement,
  evidenceLibrary: EvidenceRecord[]
): Promise<{ matches: EvidenceMatchResult[]; mode: 'gemini' | 'deterministic' }> {
  const localMatches = matchEvidenceToRequirement(requirement, evidenceLibrary, 6);
  try {
    const res = await fetch('/api/ai/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requirements: [{ id: requirement.id, description: requirement.description, category: requirement.category }],
        evidence: evidenceLibrary.slice(0, 25).map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          description: e.description,
          tags: e.tags,
        })),
      }),
    });
    if (!res.ok) {
      return { matches: localMatches, mode: 'deterministic' };
    }
    const payload = await res.json();
    const evMap = new Map(evidenceLibrary.map((e) => [e.id, e]));
    const aiMatches: EvidenceMatchResult[] = (payload.matches || [])
      .filter((m: { evidenceId: string; requirementId: string }) => m.requirementId === requirement.id && evMap.has(m.evidenceId))
      .map((m: { evidenceId: string; score: number; rationale: string }) => ({
        evidence: evMap.get(m.evidenceId)!,
        score: Math.max(0, Math.min(100, Math.round(m.score))),
        rationale: m.rationale,
        matchedTerms: [],
      }))
      .sort((a: EvidenceMatchResult, b: EvidenceMatchResult) => b.score - a.score);
    return { matches: aiMatches.length > 0 ? aiMatches : localMatches, mode: aiMatches.length > 0 ? 'gemini' : 'deterministic' };
  } catch {
    return { matches: localMatches, mode: 'deterministic' };
  }
}
