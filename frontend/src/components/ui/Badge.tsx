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
    'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
  success:
    'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  warning:
    'bg-amber-500/15 text-amber-400 border-amber-500/25',
  danger:
    'bg-red-500/15 text-red-400 border-red-500/25',
  info:
    'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  draft:
    'bg-slate-500/15 text-slate-400 border-slate-500/25',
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
