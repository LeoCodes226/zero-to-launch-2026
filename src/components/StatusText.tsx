import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { ComplianceStatus } from '../domain/types.ts';

export function ComplianceStatusText({ status }: { status: ComplianceStatus }) {
  switch (status) {
    case 'Compliant':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Compliant
        </span>
      );
    case 'Partial':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Partial
        </span>
      );
    case 'Missing':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          Missing
        </span>
      );
    case 'Needs Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          Needs Review
        </span>
      );
    case 'Not Applicable':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
          Not Applicable
        </span>
      );
  }
}

export function ReadinessStatusText({
  effectiveStatus,
}: {
  effectiveStatus: string;
}) {
  if (effectiveStatus === 'Submission Blocked' || effectiveStatus === 'Blocked' || effectiveStatus === 'Critical') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        {effectiveStatus}
      </span>
    );
  }
  if (effectiveStatus === 'Mandatory Review Required' || effectiveStatus === 'At Risk') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        {effectiveStatus}
      </span>
    );
  }
  if (effectiveStatus === 'High Readiness') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        {effectiveStatus}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      {effectiveStatus}
    </span>
  );
}

export function formatMoney(amount: number | null, currency: string): string {
  if (amount === null) return `Unknown (${currency !== 'Unknown' ? currency : '—'})`;
  const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'USD' ? '$' : `${currency} `;
  return `${sym}${amount.toLocaleString()}`;
}

export function daysUntil(isoDate: string): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
