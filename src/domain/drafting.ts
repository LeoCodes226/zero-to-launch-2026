import type {
  EvidenceRecord,
  Opportunity,
  OrganizationProfile,
  ProposalSection,
} from './types.ts';

export function deterministicDraftSection(
  section: ProposalSection,
  opportunity: Opportunity,
  organization: OrganizationProfile,
  evidenceLibrary: EvidenceRecord[]
): string {
  const evMap = new Map(evidenceLibrary.map((e) => [e.id, e]));
  const linkedReqs = opportunity.requirements.filter(
    (r) => r.proposalSectionId === section.id || section.linkedRequirementIds.includes(r.id)
  );
  const directEvIds = new Set<string>([
    ...section.linkedEvidenceIds,
    ...linkedReqs.flatMap((r) => r.evidenceIds),
  ]);
  const linkedEvidence = Array.from(directEvIds)
    .map((id) => evMap.get(id))
    .filter((e): e is EvidenceRecord => Boolean(e));

  const missingReqs = linkedReqs.filter((r) => r.complianceStatus !== 'Compliant');
  const unverifiedEvidence = linkedEvidence.filter((e) => e.verificationStatus !== 'Verified');

  const lines: string[] = [];
  lines.push(`### ${section.title}`);
  lines.push('');
  lines.push(
    `This section addresses ${opportunity.issuer}'s solicitation **${opportunity.title}** (${opportunity.referenceId}) on behalf of **${organization.name}** (${organization.legalEntity}).`
  );
  lines.push('');

  if (linkedReqs.length > 0) {
    lines.push('#### Requirement Coverage');
    for (const req of linkedReqs) {
      const evRefs =
        req.evidenceIds.length > 0
          ? req.evidenceIds.map((id) => `[${id}]`).join(', ')
          : '[NEEDS VERIFIED EVIDENCE]';
      lines.push(
        `- **${req.id}** (${req.mandatory ? 'Mandatory' : 'Preferred'} · Status: ${req.complianceStatus}): ${req.description} — Evidence: ${evRefs}`
      );
    }
    lines.push('');
  } else {
    lines.push(
      `No requirements are currently mapped directly to this section. [NEEDS VERIFIED EVIDENCE]`
    );
    lines.push('');
  }

  lines.push('#### Response Narrative');
  switch (section.title) {
    case 'Executive Summary':
      lines.push(
        `${organization.name} submits this proposal in response to ${opportunity.title}. ${organization.summary}`
      );
      lines.push('');
      lines.push(
        `Our approach aligns with ${opportunity.issuer}'s core objectives across ${linkedReqs.length || 'the defined'} solicitation requirements. Budget baseline: ${opportunity.budget !== null ? `${opportunity.currency} ${opportunity.budget.toLocaleString()}` : '[NEEDS VERIFIED EVIDENCE] (ceiling not confirmed)'}.`
      );
      break;
    case 'Financial Narrative':
      lines.push(
        `The proposed financial structure reflects ${opportunity.currency} billing aligned to verifiable delivery milestones. ${opportunity.budget !== null ? `Reference ceiling stated by issuer: ${opportunity.currency} ${opportunity.budget.toLocaleString()}.` : 'Maximum funding ceiling requires buyer clarification [NEEDS VERIFIED EVIDENCE].'}`
      );
      lines.push('');
      lines.push(
        'Line-item unit rates, audited financial statements, and tax clearance certificates must be verified by the Finance Reviewer prior to submission: [NEEDS VERIFIED EVIDENCE].'
      );
      break;
    case 'Compliance Statement':
      lines.push(
        `Out of ${opportunity.requirements.filter((r) => r.mandatory).length} mandatory requirements identified in ${opportunity.referenceId}, ${opportunity.requirements.filter((r) => r.mandatory && r.complianceStatus === 'Compliant').length} are currently marked Compliant.`
      );
      if (missingReqs.length > 0) {
        lines.push('');
        lines.push(
          `**Open Compliance Exceptions Requiring Resolution:** ${missingReqs.map((r) => r.id).join(', ')}. Final compliance attestation cannot be signed until verified evidence is attached: [NEEDS VERIFIED EVIDENCE].`
        );
      }
      break;
    default:
      lines.push(
        `${organization.name} will execute the activities required under **${section.title}** using documented governance controls, named accountability (${section.owner}), and measurable acceptance checkpoints tied to ${opportunity.referenceId}.`
      );
      break;
  }
  lines.push('');

  if (linkedEvidence.length > 0) {
    lines.push('#### Supporting Evidence Referenced');
    for (const ev of linkedEvidence) {
      const caveat =
        ev.verificationStatus !== 'Verified'
          ? ' — *[Unverified: verify before submission — NEEDS VERIFIED EVIDENCE]*'
          : '';
      lines.push(
        `- **${ev.id} — ${ev.title}** (${ev.category}, ${ev.verificationStatus}): ${ev.description} *(Source: ${ev.source})*${caveat}`
      );
    }
    lines.push('');
  } else {
    lines.push('#### Supporting Evidence Referenced');
    lines.push(
      'No verified evidence records are linked to this section yet. Attach approved references from the Evidence Library: [NEEDS VERIFIED EVIDENCE].'
    );
    lines.push('');
  }

  if (unverifiedEvidence.length > 0 || missingReqs.length > 0) {
    lines.push('#### Verification Flags');
    if (missingReqs.length > 0) {
      lines.push(
        `- Unresolved mapped requirements: ${missingReqs.map((r) => `${r.id} (${r.complianceStatus})`).join(', ')}.`
      );
    }
    if (unverifiedEvidence.length > 0) {
      lines.push(
        `- Unverified linked evidence: ${unverifiedEvidence.map((e) => e.id).join(', ')}.`
      );
    }
    lines.push('');
  }

  lines.push(
    `*Draft generated deterministically from workspace records for synthetic demo review. Confirm all bracketed placeholders before external submission.*`
  );

  return lines.join('\n');
}
