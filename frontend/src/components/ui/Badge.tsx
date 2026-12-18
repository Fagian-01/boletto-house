import type { ReactNode } from 'react';

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'draft';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'bg-[var(--text-muted)]/10 text-[var(--text-muted)] border-[var(--border-primary)]',
  success:
    'bg-[var(--status-success)]/10 text-[var(--status-success)] border-[var(--status-success)]/25',
  warning:
    'bg-[var(--status-warning)]/10 text-[var(--status-warning)] border-[var(--status-warning)]/25',
  danger:
    'bg-[var(--status-danger)]/10 text-[var(--status-danger)] border-[var(--status-danger)]/25',
  info:
    'bg-[var(--status-info)]/10 text-[var(--status-info)] border-[var(--status-info)]/25',
  draft:
    'bg-[var(--text-muted)]/8 text-[var(--text-muted)] border-[var(--border-primary)]',
};

export default function Badge({
  variant = 'default',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

// ─── Helpers for mapping status strings to variants ─────────────────────────

export function eventStatusVariant(
  status: string
): BadgeVariant {
  switch (status) {
    case 'published':
      return 'success';
    case 'draft':
      return 'draft';
    case 'cancelled':
      return 'danger';
    case 'finished':
      return 'info';
    default:
      return 'default';
  }
}

export function orderStatusVariant(
  status: string
): BadgeVariant {
  switch (status) {
    case 'completed':
      return 'success';
    case 'pending':
      return 'warning';
    case 'cancelled':
      return 'danger';
    case 'expired':
      return 'danger';
    default:
      return 'default';
  }
}

export function paymentStatusVariant(
  status: string
): BadgeVariant {
  switch (status) {
    case 'paid':
      return 'success';
    case 'pending':
      return 'warning';
    case 'failed':
      return 'danger';
    case 'expired':
      return 'danger';
    default:
      return 'default';
  }
}

export function ticketStatusVariant(
  status: string
): BadgeVariant {
  switch (status) {
    case 'valid':
      return 'success';
    case 'used':
      return 'info';
    case 'cancelled':
      return 'danger';
    default:
      return 'default';
  }
}
