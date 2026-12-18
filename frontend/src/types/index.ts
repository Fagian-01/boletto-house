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

export interface RoleRequestItem {
  id: number;
  user_id: number;
  requested_role: 'organizer' | 'gate_staff';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: number | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MyRoleRequestsResponse {
  role_requests: RoleRequestItem[];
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

// ─── Seats ─────────────────────────────────────────────────────────────────

export type SeatStatus = 'available' | 'reserved' | 'sold';

export interface Seat {
  id: number;
  ticket_type_id?: number;
  row_label: string;
  seat_number: number;
  label: string;
  status: SeatStatus;
}

export interface TicketTypeSeatInfo {
  id: number;
  name: string;
  has_seat_map: boolean;
  seats: Seat[];
}

export interface PublicSeatsResponse {
  ticket_types: TicketTypeSeatInfo[];
}

// ─── Order ──────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'completed' | 'cancelled' | 'expired';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired';

export interface SeatReservation {
  id: number;
  seat_id: number;
  order_id: number;
  order_item_id: number | null;
  expires_at: string;
  seat?: Seat;
}

export interface Order {
  id: number;
  user_id: number;
  order_code: string;
  total_amount: string; // decimal from Laravel
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_token?: string | null;
  payment_url?: string | null;
  payment_method?: string | null;
  paid_at?: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  user?: User;
  order_items?: OrderItem[];
  seat_reservations?: SeatReservation[];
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
  order?: Order;
  tickets?: Ticket[];
}

// ─── Ticket ─────────────────────────────────────────────────────────────────

export type TicketStatus = 'valid' | 'used' | 'cancelled';

export interface Ticket {
  id: number;
  order_item_id: number;
  seat_id?: number | null;
  ticket_code: string;
  qr_token: string;
  status: TicketStatus;
  checked_in_at: string | null;
  checked_in_by: number | null;
  created_at: string;
  updated_at: string;
  order_item?: OrderItem;
  seat?: Seat | null;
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

export interface AdminDashboardData {
  total_users: number;
  total_customers: number;
  total_organizers: number;
  total_gate_staff: number;
  total_admins: number;
  total_events: number;
  published_events: number;
  total_orders: number;
  paid_orders: number;
  pending_orders: number;
  total_tickets: number;
  checked_in_tickets: number;
  total_revenue: number;
  revenue_this_month: number;
  pending_role_requests_count: number;
  pending_gate_staff_requests: number;
  pending_role_requests: {
    id: number;
    user: string;
    email: string;
    requested_role: string;
    status: string;
    date: string;
  }[];
  recent_events: {
    id: number;
    title: string;
    organizer: string;
    location: string;
    date: string;
    status: string;
  }[];
  recent_orders: {
    id: number;
    order_code: string;
    customer: string;
    email: string;
    total_amount: number;
    status: string;
    payment_status: string;
    date: string;
  }[];
}

export interface GateStaffRequest {
  id: number;
  user_id: number;
  organizer_id: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: number | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  user?: User;
  organizer?: User;
  reviewer?: User;
  events?: Event[];
}
