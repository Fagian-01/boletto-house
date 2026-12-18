import type { Event, Seat, TicketType } from '@/types';

export interface CheckoutItem {
  ticket_type_id: number;
  ticket_type_name: string;
  price: string;
  quantity: number;
  seat_ids: number[];
  seats: Seat[];
}

export interface CheckoutDraft {
  event: Pick<Event, 'id' | 'title' | 'location' | 'event_date'>;
  items: CheckoutItem[];
  total: number;
}

const KEY = 'boletto_checkout_draft';

export function saveCheckoutDraft(draft: CheckoutDraft): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function readCheckoutDraft(): CheckoutDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CheckoutDraft) : null;
  } catch {
    return null;
  }
}

export function clearCheckoutDraft(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(KEY);
}

export function buildCheckoutItem(
  ticketType: TicketType,
  quantity: number,
  seats: Seat[]
): CheckoutItem {
  return {
    ticket_type_id: ticketType.id,
    ticket_type_name: ticketType.name,
    price: ticketType.price,
    quantity,
    seat_ids: seats.map((s) => s.id),
    seats,
  };
}
