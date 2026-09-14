// ─── User & Auth ────────────────────────────────────────────────────────────

export type Role = 'customer' | 'organizer' | 'gate_staff' | 'platform_admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface MeResponse {
  user: User;
}

// ─── Event ──────────────────────────────────────────────────────────────────

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'finished';

export interface Event {
  id: number;
  organizer_id: number;
  title: string;
  slug: string;
  description: string | null;
  location: string;
  event_date: string;
  poster: string | null;
  status: EventStatus;
  created_at: string;
  updated_at: string;
  organizer?: User;
  ticket_types?: TicketType[];
}

// ─── Ticket Type ────────────────────────────────────────────────────────────

export interface TicketType {
  id: number;
  event_id: number;
  name: string;
  description: string | null;
  price: string; // decimal comes as string from Laravel
  quota: number;
  sold: number;
  sale_start: string | null;
  sale_end: string | null;
  created_at: string;
  updated_at: string;
  event?: Event;
}

// ─── Order ──────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'expired';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired';

export interface Order {
  id: number;
  user_id: number;
  order_code: string;
  total_amount: string; // decimal from Laravel
  status: OrderStatus;
  payment_status: PaymentStatus;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

// ─── Order Item ─────────────────────────────────────────────────────────────

export interface OrderItem {
  id: number;
  order_id: number;
  ticket_type_id: number;
  quantity: number;
  price: string;
  subtotal: string;
  created_at: string;
  updated_at: string;
  ticket_type?: TicketType;
  tickets?: Ticket[];
}

// ─── Ticket ─────────────────────────────────────────────────────────────────

export type TicketStatus = 'valid' | 'used' | 'cancelled';

export interface Ticket {
  id: number;
  order_item_id: number;
  ticket_code: string;
  qr_token: string;
  status: TicketStatus;
  checked_in_at: string | null;
  checked_in_by: number | null;
  created_at: string;
  updated_at: string;
  order_item?: OrderItem;
  checked_in_by_user?: User;
}

// ─── API Errors ─────────────────────────────────────────────────────────────

export interface ApiValidationError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface ApiMessageResponse {
  message: string;
}
