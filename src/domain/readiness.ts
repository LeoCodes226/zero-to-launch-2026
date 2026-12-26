import type { ComplianceStatus, EvidenceRecord, Opportunity, Requirement } from './types.ts';

export type ReadinessCategory =
  | 'Critical'
  | 'At Risk'
  | 'Needs Final Review'
  | 'High Readiness';

export type BlockerOverride =
  | 'None'
  | 'Mandatory Review Required'
  | 'Submission Blocked';

export interface ComponentScore {
  key:
    | 'mandatoryCompliance'
    | 'overallCoverage'
    | 'evidenceCompleteness'
    | 'proposalCompletion'
    | 'reviewApproval'
    | 'submissionChecklist';
  label: string;
  weight: number; // percentage e.g. 35
  rawRatio: number | null; // 0..1, null when denominator empty
  weightedPoints: number; // 0..weight
  numeratorLabel: string;
  insufficientData: boolean;
}

export interface PrioritizedAction {
  id: string;
  severity: 'Critical' | 'High' | 'Medium';
  title: string;
  detail: string;
  route: string;
}

export interface ReadinessResult {
  score: number; // 0..100 rounded integer
  exactScore: number;
  category: ReadinessCategory;
  override: BlockerOverride;
  effectiveStatus: 'Submission Blocked' | 'Mandatory Review Required' | ReadinessCategory;
  components: ComponentScore[];
  mandatoryBlockers: Requirement[];
  unresolvedMandatoryCount: number;
  missingMandatoryCount: number;
  needsReviewMandatoryCount: number;
  partialMandatoryCount: number;
  evidenceGaps: Requirement[];
  expiredLinkedEvidence: EvidenceRecord[];
  unverifiedLinkedEvidence: EvidenceRecord[];
  incompleteSectionsCount: number;
  pendingApprovalsCount: number;
  incompleteChecklistCount: number;
  insufficientInformation: boolean;
  prioritizedActions: PrioritizedAction[];
}

export function getComplianceValue(status: ComplianceStatus): number | null {
  switch (status) {
    case 'Compliant':
      return 1;
    case 'Partial':
      return 0.5;
    case 'Missing':
      return 0;
    case 'Needs Review':
      return 0;
    case 'Not Applicable':
      return null;
  }
}

export function isJustifiedNA(req: Requirement): boolean {
  return (
    req.complianceStatus === 'Not Applicable' &&
    Boolean(req.naJustification && req.naJustification.trim().length >= 5) &&
    Boolean(req.naReviewed)
  );
}

export function isEvidenceExpired(ev: EvidenceRecord, refDate = new Date()): boolean {
  if (!ev.expirationDate) return false;
  const exp = new Date(ev.expirationDate);
  if (Number.isNaN(exp.getTime())) return false;
  return exp.getTime() < refDate.getTime();
}

export function categorizeReadiness(score: number): ReadinessCategory {
  if (score >= 90) return 'High Readiness';
  if (score >= 70) return 'Needs Final Review';
  if (score >= 40) return 'At Risk';
  return 'Critical';
}

export function calculateReadiness(
  opportunity: Opportunity,
  evidenceLibrary: EvidenceRecord[],
  refDate = new Date()
): ReadinessResult {
  const evidenceMap = new Map(evidenceLibrary.map((e) => [e.id, e]));

  // Active requirements exclude ONLY justified and reviewed Not Applicable requirements
  const activeReqs = opportunity.requirements.filter((r) => !isJustifiedNA(r));
  const mandatoryReqs = activeReqs.filter((r) => r.mandatory);

  const scoreReq = (r: Requirement): number => {
    if (r.complianceStatus === 'Not Applicable') {
      // Unjustified or unreviewed N/A cannot boost compliance
      return 0;
    }
    return getComplianceValue(r.complianceStatus) ?? 0;
  };

  // 1. Mandatory Compliance (35%)
  const mandatoryRatio =
    mandatoryReqs.length > 0
      ? mandatoryReqs.reduce((sum, r) => sum + scoreReq(r), 0) / mandatoryReqs.length
      : null;

  // 2. Overall Requirement Coverage (20%)
  const overallRatio =
    activeReqs.length > 0
      ? activeReqs.reduce((sum, r) => sum + scoreReq(r), 0) / activeReqs.length
      : null;

  // 3. Evidence Completeness (15%)
  const reqsWithValidEvidence = activeReqs.filter((r) => {
    if (r.evidenceIds.length === 0) return false;
    return r.evidenceIds.some((id) => {
      const ev = evidenceMap.get(id);
      return ev && ev.verificationStatus === 'Verified' && !isEvidenceExpired(ev, refDate);
    });
  });
  const evidenceRatio =
    activeReqs.length > 0 ? reqsWithValidEvidence.length / activeReqs.length : null;

  // 4. Proposal Completion (15%)
  const sectionCredit = (status: string, content: string): number => {
    const hasPlaceholder = content.includes('[NEEDS VERIFIED EVIDENCE]');
    if (status === 'Approved') return hasPlaceholder ? 0.85 : 1;
    if (status === 'In Review') return hasPlaceholder ? 0.65 : 0.8;
    if (status === 'Draft' && content.trim().length > 40) return 0.5;
    return 0;
  };
  const proposalRatio =
    opportunity.proposalSections.length > 0
      ? opportunity.proposalSections.reduce(
          (sum, s) => sum + sectionCredit(s.status, s.content),
          0
        ) / opportunity.proposalSections.length
      : null;

  // 5. Review & Approval Completion (10%)
  const approvedCount = opportunity.approvals.filter((a) => a.status === 'Approved').length;
  const approvalRatio =
    opportunity.approvals.length > 0 ? approvedCount / opportunity.approvals.length : null;

  // 6. Submission Checklist Completion (5%)
  const completedChecklist = opportunity.checklist.filter((c) => c.completed).length;
  const checklistRatio =
    opportunity.checklist.length > 0 ? completedChecklist / opportunity.checklist.length : null;

  const components: ComponentScore[] = [
    {
      key: 'mandatoryCompliance',
      label: 'Mandatory Compliance',
      weight: 35,
      rawRatio: mandatoryRatio,
      weightedPoints: (mandatoryRatio ?? 0) * 35,
      numeratorLabel:
        mandatoryReqs.length > 0
          ? `${mandatoryReqs.reduce((s, r) => s + scoreReq(r), 0).toFixed(1)} / ${mandatoryReqs.length}`
          : 'No mandatory items',
      insufficientData: mandatoryRatio === null,
    },
    {
      key: 'overallCoverage',
      label: 'Overall Requirement Coverage',
      weight: 20,
      rawRatio: overallRatio,
      weightedPoints: (overallRatio ?? 0) * 20,
      numeratorLabel:
        activeReqs.length > 0
          ? `${activeReqs.reduce((s, r) => s + scoreReq(r), 0).toFixed(1)} / ${activeReqs.length}`
          : 'No active requirements',
      insufficientData: overallRatio === null,
    },
    {
      key: 'evidenceCompleteness',
      label: 'Evidence Completeness',
      weight: 15,
      rawRatio: evidenceRatio,
      weightedPoints: (evidenceRatio ?? 0) * 15,
      numeratorLabel:
        activeReqs.length > 0
          ? `${reqsWithValidEvidence.length} / ${activeReqs.length} backed by verified evidence`
          : 'No active requirements',
      insufficientData: evidenceRatio === null,
    },
    {
      key: 'proposalCompletion',
      label: 'Proposal Completion',
      weight: 15,
      rawRatio: proposalRatio,
      weightedPoints: (proposalRatio ?? 0) * 15,
      numeratorLabel:
        opportunity.proposalSections.length > 0
          ? `${opportunity.proposalSections.filter((s) => s.status === 'Approved' || s.status === 'In Review').length} / ${opportunity.proposalSections.length} in review or approved`
          : 'No proposal sections',
      insufficientData: proposalRatio === null,
    },
    {
      key: 'reviewApproval',
      label: 'Review & Approval Completion',
      weight: 10,
      rawRatio: approvalRatio,
      weightedPoints: (approvalRatio ?? 0) * 10,
      numeratorLabel:
        opportunity.approvals.length > 0
          ? `${approvedCount} / ${opportunity.approvals.length} approved`
          : 'No approval gates',
      insufficientData: approvalRatio === null,
    },
    {
      key: 'submissionChecklist',
      label: 'Submission Checklist Completion',
      weight: 5,
      rawRatio: checklistRatio,
      weightedPoints: (checklistRatio ?? 0) * 5,
      numeratorLabel:
        opportunity.checklist.length > 0
          ? `${completedChecklist} / ${opportunity.checklist.length} completed`
          : 'No checklist items',
      insufficientData: checklistRatio === null,
    },
  ];

  const exactScore = components.reduce((sum, c) => sum + c.weightedPoints, 0);
  const score = Math.max(0, Math.min(100, Math.round(exactScore)));
  const category = categorizeReadiness(score);

  // Mandatory blockers override
  const mandatoryBlockers = mandatoryReqs.filter((r) => r.complianceStatus !== 'Compliant');
  const missingMandatoryCount = mandatoryBlockers.filter(
    (r) => r.complianceStatus === 'Missing' || (r.complianceStatus === 'Not Applicable' && !isJustifiedNA(r))
  ).length;
  const needsReviewMandatoryCount = mandatoryBlockers.filter(
    (r) => r.complianceStatus === 'Needs Review'
  ).length;
  const partialMandatoryCount = mandatoryBlockers.filter(
    (r) => r.complianceStatus === 'Partial'
  ).length;

  let override: BlockerOverride = 'None';
  if (missingMandatoryCount > 0 || opportunity.bidNoBid.mandatoryEligibilityFailed) {
    override = 'Submission Blocked';
  } else if (needsReviewMandatoryCount > 0 || partialMandatoryCount > 0) {
    override = 'Mandatory Review Required';
  }

  const effectiveStatus = override !== 'None' ? override : category;

  const evidenceGaps = activeReqs.filter((r) => {
    if (r.evidenceIds.length === 0) return true;
    return !r.evidenceIds.some((id) => {
      const ev = evidenceMap.get(id);
      return ev && ev.verificationStatus === 'Verified' && !isEvidenceExpired(ev, refDate);
    });
  });

  const linkedIds = new Set(activeReqs.flatMap((r) => r.evidenceIds));
  const expiredLinkedEvidence: EvidenceRecord[] = [];
  const unverifiedLinkedEvidence: EvidenceRecord[] = [];
  for (const id of linkedIds) {
    const ev = evidenceMap.get(id);
    if (!ev) continue;
    if (isEvidenceExpired(ev, refDate)) expiredLinkedEvidence.push(ev);
    if (ev.verificationStatus !== 'Verified') unverifiedLinkedEvidence.push(ev);
  }

  const incompleteSectionsCount = opportunity.proposalSections.filter(
    (s) => s.status !== 'Approved'
  ).length;
  const pendingApprovalsCount = opportunity.approvals.filter(
    (a) => a.status !== 'Approved'
  ).length;
  const incompleteChecklistCount = opportunity.checklist.filter((c) => !c.completed).length;

  const insufficientInformation = components.some((c) => c.insufficientData);

  const prioritizedActions: PrioritizedAction[] = [];
  if (opportunity.bidNoBid.mandatoryEligibilityFailed) {
    prioritizedActions.push({
      id: 'act-eligibility-blocker',
      severity: 'Critical',
      title: 'Mandatory eligibility failure recorded',
      detail: opportunity.bidNoBid.eligibilityFailureReason || 'Review Bid / No-Bid assessment.',
      route: '/review',
    });
  }
  for (const req of mandatoryBlockers.slice(0, 4)) {
    prioritizedActions.push({
      id: `act-${req.id}`,
      severity: req.complianceStatus === 'Missing' ? 'Critical' : 'High',
      title: `${req.id}: ${req.title}`,
      detail: `Mandatory requirement is ${req.complianceStatus}. ${req.evidenceIds.length === 0 ? 'No evidence linked.' : 'Update verification or status.'}`,
      route: '/compliance',
    });
  }
  if (expiredLinkedEvidence.length > 0) {
    prioritizedActions.push({
      id: 'act-expired-ev',
      severity: 'High',
      title: `${expiredLinkedEvidence.length} linked evidence record(s) expired`,
      detail: expiredLinkedEvidence.map((e) => e.title).join(', '),
      route: '/knowledge',
    });
  }
  const placeholderSections = opportunity.proposalSections.filter((s) =>
    s.content.includes('[NEEDS VERIFIED EVIDENCE]')
  );
  if (placeholderSections.length > 0) {
    prioritizedActions.push({
      id: 'act-placeholders',
      severity: 'Medium',
      title: `${placeholderSections.length} section(s) contain [NEEDS VERIFIED EVIDENCE]`,
      detail: placeholderSections.map((s) => s.title).slice(0, 3).join(', '),
      route: '/proposals',
    });
  }
  if (pendingApprovalsCount > 0) {
    prioritizedActions.push({
      id: 'act-approvals',
      severity: 'Medium',
      title: `${pendingApprovalsCount} approval gate(s) pending`,
      detail: opportunity.approvals
        .filter((a) => a.status !== 'Approved')
        .map((a) => a.role)
        .join(', '),
      route: '/collaboration',
    });
  }

  return {
    score,
    exactScore,
    category,
    override,
    effectiveStatus,
    components,
    mandatoryBlockers,
    unresolvedMandatoryCount: mandatoryBlockers.length,
    missingMandatoryCount,
    needsReviewMandatoryCount,
    partialMandatoryCount,
    evidenceGaps,
    expiredLinkedEvidence,
    unverifiedLinkedEvidence,
    incompleteSectionsCount,
    pendingApprovalsCount,
    incompleteChecklistCount,
    insufficientInformation,
    prioritizedActions,
  };
}
