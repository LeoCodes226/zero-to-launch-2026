import type { EvidenceRecord, Requirement } from './types.ts';

export interface EvidenceMatchResult {
  evidence: EvidenceRecord;
  score: number; // 0..100
  rationale: string;
  matchedTerms: string[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'must', 'shall',
  'should', 'required', 'requirement', 'provide', 'including', 'all', 'are', 'not',
  'any', 'per', 'into', 'over', 'under', 'within', 'their', 'our', 'can', 'has', 'was',
  'were', 'being', 'been', 'also', 'such', 'which', 'than', 'more', 'other', 'only',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

const CATEGORY_ALIGNMENT: Record<string, string[]> = {
  Certification: ['Certification', 'Policy'],
  Security: ['Certification', 'Policy', 'Technical Capability'],
  Technical: ['Technical Capability', 'Previous Project', 'Case Study'],
  Deliverable: ['Previous Project', 'Case Study', 'Technical Capability'],
  Financial: ['Financial Document', 'Organization Profile'],
  Eligibility: ['Organization Profile', 'Certification', 'Financial Document'],
  Mandatory: ['Certification', 'Policy', 'Organization Profile', 'Financial Document'],
  Legal: ['Policy', 'Organization Profile'],
  Evaluation: ['Case Study', 'Previous Project', 'Team Qualification', 'Reference'],
  Submission: ['Organization Profile', 'Policy'],
};

export function matchEvidenceToRequirement(
  requirement: Requirement,
  evidenceLibrary: EvidenceRecord[],
  topN = 5
): EvidenceMatchResult[] {
  const reqTokens = new Set(
    tokenize(`${requirement.title} ${requirement.description} ${requirement.category}`)
  );
  const alignedCategories = CATEGORY_ALIGNMENT[requirement.category] ?? [];

  const results: EvidenceMatchResult[] = evidenceLibrary.map((ev) => {
    const evText = `${ev.title} ${ev.description} ${ev.tags.join(' ')} ${ev.category}`;
    const evTokens = new Set(tokenize(evText));
    const matchedTerms: string[] = [];

    for (const token of reqTokens) {
      if (evTokens.has(token)) {
        matchedTerms.push(token);
      } else {
        for (const evTok of evTokens) {
          if (evTok.length >= 5 && token.length >= 5 && (evTok.startsWith(token.slice(0, 5)) || token.startsWith(evTok.slice(0, 5)))) {
            matchedTerms.push(token);
            break;
          }
        }
      }
    }

    const uniqueTerms = Array.from(new Set(matchedTerms));
    const keywordScore =
      reqTokens.size > 0 ? Math.min(65, (uniqueTerms.length / Math.min(reqTokens.size, 6)) * 65) : 0;
    const categoryBonus = alignedCategories.includes(ev.category) ? 25 : 0;
    const tagBonus = ev.tags.some((t) => reqTokens.has(t.toLowerCase())) ? 10 : 0;
    const verificationPenalty = ev.verificationStatus === 'Verified' ? 0 : -10;
    const rawScore = Math.max(0, Math.min(100, Math.round(keywordScore + categoryBonus + tagBonus + verificationPenalty)));

    const reasons: string[] = [];
    if (categoryBonus > 0) reasons.push(`Category aligns with ${requirement.category} (${ev.category})`);
    if (uniqueTerms.length > 0) reasons.push(`Matches terms: ${uniqueTerms.slice(0, 4).join(', ')}`);
    if (ev.verificationStatus !== 'Verified') reasons.push(`Status: ${ev.verificationStatus}`);

    return {
      evidence: ev,
      score: rawScore,
      rationale:
        reasons.length > 0 ? reasons.join('. ') : 'Low lexical and category overlap; manual review recommended.',
      matchedTerms: uniqueTerms,
    };
  });

  return results.sort((a, b) => b.score - a.score).slice(0, topN);
}
