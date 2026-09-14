/**
 * Formatting helpers for consistent display across the app.
 * Uses Indonesian locale to match the backend language.
 */

export function formatCurrency(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function formatShortDate(dateString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    // Event
    draft: 'Draf',
    published: 'Dipublikasi',
    cancelled: 'Dibatalkan',
    finished: 'Selesai',
    // Order
    pending: 'Menunggu',
    completed: 'Selesai',
    expired: 'Kedaluwarsa',
    // Payment
    paid: 'Dibayar',
    failed: 'Gagal',
    // Ticket
    valid: 'Valid',
    used: 'Sudah Digunakan',
  };
  return labels[status] || status;
}
