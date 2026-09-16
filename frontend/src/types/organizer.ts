export interface OrganizerDashboardData {
  total_events: number;
  published_events: number;
  total_orders: number;
  total_tickets: number;
  pending_gate_staff_requests: number;
  recent_events: {
    id: number;
    title: string;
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
    date: string;
  }[];
}
