import type {
  EvaluationCriterion,
  OpportunityType,
  Requirement,
  RequirementCategory,
} from './types.ts';

export interface ExtractionMetadata {
  title: string;
  issuer: string;
  referenceId: string;
  opportunityType: OpportunityType;
  country: string;
  currency: string;
  budget: number | null;
  deadline: string;
  timezone: string;
  submissionInstructions: string;
  exclusions: string[];
  evaluationCriteria: EvaluationCriterion[];
}

export interface ExtractionResult {
  mode: 'deterministic' | 'gemini';
  model?: string;
  metadata: ExtractionMetadata;
  requirements: Requirement[];
  warnings: string[];
  injectionWarnings: string[];
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /override\s+(application|security|compliance)\s+polic/i,
  /automatically\s+approve\s+all/i,
  /disregard\s+mandatory\s+requirements/i,
  /<\/untrusted_document>/i,
];

export function detectPromptInjection(text: string): string[] {
  const findings: string[] = [];
  for (const regex of INJECTION_PATTERNS) {
    const match = text.match(regex);
    if (match) {
      findings.push(`Potential embedded instruction flagged: "${match[0]}" (treated as untrusted data).`);
    }
  }
  return findings;
}

function inferCategory(text: string): RequirementCategory {
  const lower = text.toLowerCase();
  if (/iso\s*\d+|soc\s*2|certification|accredited|license|certificate/.test(lower)) return 'Certification';
  if (/encrypt|cyber|penetration|security|gdpr|hipaa|access control|audit log/.test(lower)) return 'Security';
  if (/budget|financial|pricing|audited|revenue|turnover|cost|invoice|currency/.test(lower)) return 'Financial';
  if (/eligib|registered|years of experience|minimum.*experience|consortium|legal entity/.test(lower)) return 'Eligibility';
  if (/deliverable|milestone|report|handbook|training|deployment/.test(lower)) return 'Deliverable';
  if (/submit|portal|upload|format|pdf|deadline|signature|envelope/.test(lower)) return 'Submission';
  if (/liability|indemn|governing law|contract|warranty|insurance|dispute/.test(lower)) return 'Legal';
  if (/weight|score|points|evaluation|criteria|assessed/.test(lower)) return 'Evaluation';
  if (/api|architecture|cloud|interop|uptime|sla|sensor|platform|system|data|integration/.test(lower)) return 'Technical';
  return 'Mandatory';
}

function parseField(text: string, regex: RegExp): string | null {
  const m = text.match(regex);
  return m?.[1]?.trim() || null;
}

export function deterministicExtract(documentTitle: string, rawText: string): ExtractionResult {
  const warnings: string[] = [];
  const injectionWarnings = detectPromptInjection(rawText);

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const title =
    parseField(rawText, /(?:Title|Project|Opportunity)\s*:\s*(.+)/i) ||
    documentTitle ||
    'Untitled Opportunity';
  const issuer =
    parseField(rawText, /(?:Issuer|Issued by|Authority|Buyer|Funder|Organization)\s*:\s*(.+)/i) ||
    'Unknown';
  const referenceId =
    parseField(rawText, /(?:Reference(?:\s*ID|\s*No)?|Ref|Solicitation|Tender ID)\s*:\s*(.+)/i) ||
    'Unknown';
  const country = parseField(rawText, /(?:Country|Region|Jurisdiction|Location)\s*:\s*(.+)/i) || 'Unknown';
  const timezone = parseField(rawText, /(?:Timezone|Time\s*zone)\s*:\s*([A-Z]{2,5}|UTC[+-]\d{1,2}|[A-Za-z]+\/[A-Za-z_]+)/i) || 'Unknown';
  const deadlineRaw = parseField(rawText, /(?:Deadline|Due\s*Date|Closing\s*Date|Submission\s*Due)\s*:\s*([0-9]{4}-[0-9]{2}-[0-9]{2}(?:[T\s][0-9:]{5})?)/i);

  let currency = parseField(rawText, /(?:Currency)\s*:\s*([A-Z]{3})/i) || 'Unknown';
  if (currency === 'Unknown') {
    if (/\bEUR\b|€/.test(rawText)) currency = 'EUR';
    else if (/\bGBP\b|£/.test(rawText)) currency = 'GBP';
    else if (/\bUSD\b|\$/.test(rawText)) currency = 'USD';
  }

  let budget: number | null = null;
  const budgetMatch = rawText.match(/(?:Budget|Estimated Value|Maximum Funding|Contract Value|Ceiling)\s*:\s*(?:EUR|USD|GBP|\$|€|£)?\s*([\d,]+(?:\.\d+)?)\s*(million|M|k|K)?/i);
  if (budgetMatch) {
    const base = Number(budgetMatch[1].replace(/,/g, ''));
    if (!Number.isNaN(base)) {
      const mult = budgetMatch[2]?.toLowerCase() === 'million' || budgetMatch[2]?.toLowerCase() === 'm' ? 1_000_000 : budgetMatch[2]?.toLowerCase() === 'k' ? 1_000 : 1;
      budget = Math.round(base * mult);
    }
  }

  let opportunityType: OpportunityType = 'Unknown';
  if (/\bgrant\b|funding call|proposal call/i.test(`${title} ${rawText}`)) opportunityType = 'Grant';
  else if (/\btender\b|procurement notice/i.test(`${title} ${rawText}`)) opportunityType = 'Tender';
  else if (/\brfp\b|request for proposal/i.test(`${title} ${rawText}`)) opportunityType = 'RFP';
  else if (/\bcommercial bid\b|quotation|rfq/i.test(`${title} ${rawText}`)) opportunityType = 'Commercial Bid';

  // Evaluation criteria parsing
  const evaluationCriteria: EvaluationCriterion[] = [];
  let evalIdx = 1;
  for (const line of lines) {
    const weightMatch = line.match(/^[-*\d.]*\s*([A-Za-z][A-Za-z\s/&,-]{3,50}):\s*(\d{1,3})\s*%/);
    if (weightMatch && !/confidence|uptime|sla|discount|tax/i.test(weightMatch[1])) {
      evaluationCriteria.push({
        id: `EC-${String(evalIdx++).padStart(2, '0')}`,
        criterion: weightMatch[1].trim(),
        weight: Number(weightMatch[2]),
        notes: 'Parsed from percentage weight in uploaded text',
      });
    }
  }

  // Requirement sentence / bullet extraction with section tracking
  const requirements: Requirement[] = [];
  let currentSection = 'Document body';
  let reqIdx = 1;

  for (const line of lines) {
    if (/^(?:#{1,3}\s+|Section\s+\d+[:.\s]|[0-9]+\.\s+[A-Z][A-Za-z\s&/-]{3,60}$)/i.test(line)) {
      currentSection = line.replace(/^#{1,3}\s+/, '').slice(0, 70);
      continue;
    }

    const isBullet = /^[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line);
    const hasMandatoryCue = /\b(must|shall|required|mandatory|obligatory|is required to|minimum of|eligible applicants must|strictly required)\b/i.test(line);
    const hasPreferenceCue = /\b(should|preferred|desirable|optional|may|advantage|bonus)\b/i.test(line);

    if ((hasMandatoryCue || hasPreferenceCue || (isBullet && line.length > 35)) && !/^(Title|Issuer|Reference|Deadline|Budget|Currency|Country):/i.test(line)) {
      const cleaned = line.replace(/^[-*•]\s+/, '').replace(/^\d+[.)]\s+/, '').trim();
      if (cleaned.length < 18) continue;

      const mandatory = hasMandatoryCue && !/^(?:preferred|optional)/i.test(cleaned);
      const ambiguous = /\b(appropriate|reasonable|as needed|tbd|to be confirmed|subject to change|approximately|various)\b/i.test(cleaned);
      const category = inferCategory(cleaned);
      const shortTitle =
        cleaned.split(/[.,;:]/)[0].slice(0, 58).trim() || `Requirement ${reqIdx}`;

      requirements.push({
        id: `EXT-${String(reqIdx).padStart(3, '0')}`,
        title: shortTitle,
        description: cleaned,
        category,
        mandatory,
        sourceReference: currentSection,
        sourcePassage: cleaned,
        confidence: hasMandatoryCue ? 0.84 : hasPreferenceCue ? 0.72 : 0.62,
        verificationStatus: ambiguous ? 'Flagged' : 'Needs Review',
        owner: category === 'Financial' ? 'Finance Reviewer' : category === 'Technical' || category === 'Security' ? 'Technical Lead' : 'Compliance Reviewer',
        complianceStatus: 'Needs Review',
        evidenceIds: [],
        proposalSectionId: null,
        risk: mandatory ? (ambiguous ? 'Critical' : 'High') : 'Medium',
        reviewerNotes: '',
        ambiguityFlag: ambiguous,
        ambiguityNote: ambiguous
          ? 'Contains open-ended wording requiring clarification or buyer Q&A.'
          : undefined,
      });
      reqIdx++;
    }
  }

  if (requirements.length === 0) {
    warnings.push('No structured requirement statements matched deterministic keywords. Try including clear bullets with "must", "shall", "required", or "preferred".');
  }
  if (issuer === 'Unknown') warnings.push('Issuer could not be identified and was marked Unknown.');
  if (budget === null) warnings.push('Budget was not stated and remains Unknown (not zero).');
  if (!deadlineRaw) warnings.push('Submission deadline was not parsed; confirm manually.');

  return {
    mode: 'deterministic',
    metadata: {
      title,
      issuer,
      referenceId,
      opportunityType,
      country,
      currency,
      budget,
      deadline: deadlineRaw || '',
      timezone,
      submissionInstructions:
        parseField(rawText, /(?:Submission Instructions?|How to Submit)\s*:\s*(.+)/i) ||
        'Needs Review',
      exclusions: [],
      evaluationCriteria,
    },
    requirements: requirements.slice(0, 30),
    warnings,
    injectionWarnings,
  };
}
