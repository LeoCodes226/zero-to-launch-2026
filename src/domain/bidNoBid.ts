import type { BidNoBidState } from './types.ts';

export type BidRecommendation =
  | 'Proceed'
  | 'Proceed with Conditions'
  | 'Further Review Required'
  | 'Do Not Proceed';

export interface BidFactorResult {
  key: string;
  label: string;
  score: number | null;
  weight: number;
  normalizedWeight: number;
  contribution: number;
  status: 'Strong' | 'Moderate' | 'Weak' | 'Unknown';
  notes: string;
}

export interface BidNoBidResult {
  weightedScore: number | null;
  confidencePercent: number;
  recommendation: BidRecommendation;
  blockerTriggered: boolean;
  rationale: string;
  factors: BidFactorResult[];
}

export function evaluateBidNoBid(state: BidNoBidState): BidNoBidResult {
  const totalWeight = state.factors.reduce((sum, f) => sum + Math.max(0, f.weight), 0);
  const knownFactors = state.factors.filter((f) => f.score !== null);
  const knownWeight = knownFactors.reduce((sum, f) => sum + Math.max(0, f.weight), 0);

  const confidencePercent =
    totalWeight > 0 ? Math.round((knownWeight / totalWeight) * 100) : 0;

  const weightedScore =
    knownWeight > 0
      ? Math.round(
          knownFactors.reduce((sum, f) => sum + (f.score ?? 0) * Math.max(0, f.weight), 0) /
            knownWeight
        )
      : null;

  const factors: BidFactorResult[] = state.factors.map((f) => {
    const normalizedWeight = totalWeight > 0 ? Math.max(0, f.weight) / totalWeight : 0;
    const contribution =
      f.score !== null && knownWeight > 0
        ? (f.score * Math.max(0, f.weight)) / knownWeight
        : 0;
    const status: BidFactorResult['status'] =
      f.score === null
        ? 'Unknown'
        : f.score >= 75
          ? 'Strong'
          : f.score >= 50
            ? 'Moderate'
            : 'Weak';
    return {
      key: f.key,
      label: f.label,
      score: f.score,
      weight: f.weight,
      normalizedWeight,
      contribution,
      status,
      notes: f.notes,
    };
  });

  if (state.mandatoryEligibilityFailed) {
    return {
      weightedScore,
      confidencePercent,
      recommendation: 'Do Not Proceed',
      blockerTriggered: true,
      rationale: state.eligibilityFailureReason
        ? `Confirmed mandatory eligibility blocker: ${state.eligibilityFailureReason}`
        : 'Confirmed mandatory eligibility failure overrides weighted scoring.',
      factors,
    };
  }

  if (weightedScore === null || confidencePercent < 55) {
    return {
      weightedScore,
      confidencePercent,
      recommendation: 'Further Review Required',
      blockerTriggered: false,
      rationale: `Insufficient verified factor inputs (${confidencePercent}% weight known). Complete unknown assessments before committing proposal resources.`,
      factors,
    };
  }

  if (weightedScore >= 78 && confidencePercent >= 80) {
    return {
      weightedScore,
      confidencePercent,
      recommendation: 'Proceed',
      blockerTriggered: false,
      rationale: `Strong strategic and capability alignment (${weightedScore}/100 at ${confidencePercent}% input confidence) with no confirmed eligibility blockers.`,
      factors,
    };
  }

  if (weightedScore >= 58) {
    return {
      weightedScore,
      confidencePercent,
      recommendation: 'Proceed with Conditions',
      blockerTriggered: false,
      rationale: `Viable opportunity (${weightedScore}/100), but weaker factors or remaining unknowns (${100 - confidencePercent}% weight unverified) require risk mitigation before final submission.`,
      factors,
    };
  }

  return {
    weightedScore,
    confidencePercent,
    recommendation: 'Do Not Proceed',
    blockerTriggered: false,
    rationale: `Composite Bid / No-Bid score (${weightedScore}/100) falls below the 58-point pursuit threshold. Reallocate bid capacity unless constraints change.`,
    factors,
  };
}
