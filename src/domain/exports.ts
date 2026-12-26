import type { EvidenceRecord, Opportunity } from './types.ts';
import type { ReadinessResult } from './readiness.ts';

function csvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildComplianceMatrixCSV(
  opportunity: Opportunity,
  evidenceLibrary: EvidenceRecord[]
): string {
  const evMap = new Map(evidenceLibrary.map((e) => [e.id, e]));
  const sectionMap = new Map(opportunity.proposalSections.map((s) => [s.id, s.title]));

  const headers = [
    'Requirement ID',
    'Title',
    'Description',
    'Category',
    'Mandatory',
    'Compliance Status',
    'Verification Status',
    'Owner',
    'Evidence IDs',
    'Evidence Titles',
    'Proposal Section',
    'Risk',
    'Source Reference',
    'Reviewer Notes',
    'N/A Justification',
  ];

  const rows = opportunity.requirements.map((r) => [
    r.id,
    r.title,
    r.description,
    r.category,
    r.mandatory ? 'Yes' : 'No',
    r.complianceStatus,
    r.verificationStatus,
    r.owner,
    r.evidenceIds.join('; '),
    r.evidenceIds.map((id) => evMap.get(id)?.title || id).join('; '),
    r.proposalSectionId ? sectionMap.get(r.proposalSectionId) || r.proposalSectionId : '',
    r.risk,
    r.sourceReference,
    r.reviewerNotes,
    r.naJustification || '',
  ]);

  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function buildEvidenceIndexCSV(evidenceLibrary: EvidenceRecord[]): string {
  const headers = [
    'Evidence ID',
    'Title',
    'Category',
    'Verification Status',
    'Expiration Date',
    'Source',
    'Tags',
    'Description',
    'Synthetic Record',
  ];

  const rows = evidenceLibrary.map((e) => [
    e.id,
    e.title,
    e.category,
    e.verificationStatus,
    e.expirationDate || '',
    e.source,
    e.tags.join('; '),
    e.description,
    e.synthetic ? 'Yes' : 'No',
  ]);

  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function buildProposalMarkdown(opportunity: Opportunity): string {
  const lines: string[] = [
    `# ${opportunity.title}`,
    '',
    `- **Issuer:** ${opportunity.issuer}`,
    `- **Reference ID:** ${opportunity.referenceId}`,
    `- **Type:** ${opportunity.type}`,
    `- **Country / Region:** ${opportunity.country}`,
    `- **Currency / Budget:** ${opportunity.budget !== null ? `${opportunity.currency} ${opportunity.budget.toLocaleString()}` : `${opportunity.currency} (Unknown)`}`,
    `- **Deadline:** ${opportunity.deadline ? `${opportunity.deadline} (${opportunity.timezone})` : 'Unknown'}`,
    `- **Notice:** Synthetic demonstration record generated inside BidAtlas AI.`,
    '',
    '---',
    '',
  ];

  for (const section of [...opportunity.proposalSections].sort((a, b) => a.order - b.order)) {
    lines.push(`## ${section.order}. ${section.title}`);
    lines.push(`*Status: ${section.status} · Owner: ${section.owner}*`);
    lines.push('');
    lines.push(section.content.trim() || '*[Draft not started — NEEDS VERIFIED EVIDENCE]*');
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

export function buildReadinessReportMarkdown(
  opportunity: Opportunity,
  readiness: ReadinessResult
): string {
  const lines: string[] = [
    `# Readiness Report — ${opportunity.title}`,
    '',
    `- **Reference ID:** ${opportunity.referenceId}`,
    `- **Readiness Score:** ${readiness.score} / 100 (${readiness.category})`,
    `- **Effective Status:** ${readiness.effectiveStatus}`,
    `- **Mandatory Override:** ${readiness.override}`,
    `- **Unresolved Mandatory Requirements:** ${readiness.unresolvedMandatoryCount}`,
    `- **Missing Evidence Gaps:** ${readiness.evidenceGaps.length}`,
    `- **Pending Approvals:** ${readiness.pendingApprovalsCount}`,
    `- **Incomplete Checklist Items:** ${readiness.incompleteChecklistCount}`,
    '',
    '> Note: Readiness score measures internal submission preparedness and compliance completeness. It does NOT represent probability of winning.',
    '',
    '## Weighted Score Breakdown',
    '',
    '| Component | Weight | Raw Ratio | Weighted Points | Detail |',
    '| --- | ---: | ---: | ---: | --- |',
  ];

  for (const c of readiness.components) {
    lines.push(
      `| ${c.label} | ${c.weight}% | ${c.rawRatio === null ? 'N/A' : `${Math.round(c.rawRatio * 100)}%`} | ${c.weightedPoints.toFixed(1)} | ${c.numeratorLabel} |`
    );
  }

  lines.push('');
  lines.push('## Mandatory Blockers');
  if (readiness.mandatoryBlockers.length === 0) {
    lines.push('- None. All active mandatory requirements are marked Compliant.');
  } else {
    for (const req of readiness.mandatoryBlockers) {
      lines.push(
        `- **${req.id}** (${req.complianceStatus}): ${req.title} — Owner: ${req.owner}`
      );
    }
  }

  lines.push('');
  lines.push('## Prioritized Actions');
  for (const act of readiness.prioritizedActions) {
    lines.push(`- **[${act.severity}]** ${act.title}: ${act.detail}`);
  }

  return lines.join('\n');
}

export function buildSubmissionChecklistMarkdown(
  opportunity: Opportunity,
  readiness: ReadinessResult
): string {
  const lines: string[] = [
    `# Submission Checklist — ${opportunity.title}`,
    '',
    `- **Reference ID:** ${opportunity.referenceId}`,
    `- **Deadline:** ${opportunity.deadline ? `${opportunity.deadline} (${opportunity.timezone})` : 'Unknown'}`,
    `- **Submission Status:** ${opportunity.submissionStatus}`,
    `- **Readiness:** ${readiness.score}/100 (${readiness.effectiveStatus})`,
    '',
    '## Items',
    '',
  ];

  for (const item of opportunity.checklist) {
    lines.push(
      `- [${item.completed ? 'x' : ' '}] **${item.label}** (${item.category}${item.required ? ' · Required' : ''})${item.notes ? ` — ${item.notes}` : ''}`
    );
  }

  lines.push('');
  lines.push('## Approvals');
  for (const app of opportunity.approvals) {
    lines.push(`- **${app.role}**: ${app.status}${app.notes ? ` — ${app.notes}` : ''}`);
  }

  return lines.join('\n');
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildPrintableHTML(
  opportunity: Opportunity,
  readiness: ReadinessResult
): string {
  const sectionsHtml = [...opportunity.proposalSections]
    .sort((a, b) => a.order - b.order)
    .map(
      (s) => `
      <section style="margin-bottom:28px;page-break-inside:avoid;">
        <h2 style="font-size:18px;margin:0 0 6px;color:#0f172a;">${s.order}. ${escapeHtml(s.title)}</h2>
        <p style="font-size:12px;color:#64748b;margin:0 0 12px;">Status: ${escapeHtml(s.status)} &middot; Owner: ${escapeHtml(s.owner)}</p>
        <div style="white-space:pre-wrap;font-size:13px;line-height:1.65;color:#1e293b;">${escapeHtml(s.content || '[NEEDS VERIFIED EVIDENCE]')}</div>
      </section>`
    )
    .join('\n');

  const matrixRows = opportunity.requirements
    .map(
      (r) => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;font-family:monospace;">${escapeHtml(r.id)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(r.title)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${r.mandatory ? 'Mandatory' : 'Preferred'}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(r.complianceStatus)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(r.evidenceIds.join(', ') || 'None')}</td>
      </tr>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(opportunity.title)} — Submission Package</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 900px; margin: 32px auto; padding: 0 24px; color: #0f172a; }
    h1 { font-size: 26px; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px; }
    th { text-align: left; padding: 8px; border-bottom: 2px solid #0f172a; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom:20px;padding:12px 16px;background:#f1f5f9;border:1px solid #cbd5e1;display:flex;justify-content:space-between;align-items:center;">
    <span style="font-size:13px;">BidAtlas AI Printable Package (Use browser Print &rarr; Save as PDF)</span>
    <button onclick="window.print()" style="padding:6px 14px;background:#0f172a;color:#fff;border:0;cursor:pointer;">Print / Save PDF</button>
  </div>
  <h1>${escapeHtml(opportunity.title)}</h1>
  <p style="color:#475569;font-size:13px;margin-top:0;">${escapeHtml(opportunity.issuer)} &middot; ${escapeHtml(opportunity.referenceId)} &middot; Readiness: ${readiness.score}/100 (${escapeHtml(readiness.effectiveStatus)})</p>
  <p style="font-size:12px;color:#64748b;">Synthetic demonstration package generated locally in BidAtlas AI. Do not submit externally without verified evidence.</p>
  <hr style="border:none;border-top:1px solid #cbd5e1;margin:24px 0;" />
  <h2>Compliance Matrix Summary</h2>
  <table>
    <thead><tr><th>ID</th><th>Requirement</th><th>Type</th><th>Status</th><th>Evidence</th></tr></thead>
    <tbody>${matrixRows}</tbody>
  </table>
  <hr style="border:none;border-top:1px solid #cbd5e1;margin:28px 0;" />
  ${sectionsHtml}
</body>
</html>`;
}
