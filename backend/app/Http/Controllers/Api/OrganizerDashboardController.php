<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Order;
use App\Models\Ticket;
use App\Models\GateStaffRequest;
use Illuminate\Http\Request;

class OrganizerDashboardController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'organizer') {
            return response()->json(['message' => 'Unauthorized. Organizer access required.'], 403);
        }

        $organizerId = $user->id;

        $events = Event::where('organizer_id', $organizerId)->get();
        $eventIds = $events->pluck('id');

        $totalEvents = $events->count();
        $publishedEvents = $events->where('status', 'published')->count();

        // Orders that contain tickets/items for this organizer's events
        $orders = Order::whereHas('orderItems.ticketType.event', function ($q) use ($organizerId) {
            $q->where('organizer_id', $organizerId);
        })->with(['user', 'orderItems.ticketType.event'])->latest()->get();

        $totalOrders = $orders->count();

        // Total tickets sold for this organizer's events
        $totalTickets = Ticket::whereHas('orderItem.ticketType.event', function ($q) use ($organizerId) {
            $q->where('organizer_id', $organizerId);
        })->count();

        $recentEvents = $events->sortByDesc('created_at')->take(5)->map(function ($event) {
            return [
                'id' => $event->id,
                'title' => $event->title,
                'location' => $event->location,
                'date' => $event->event_date,
                'status' => $event->status,
            ];
        })->values();

        $recentOrders = $orders->take(5)->map(function ($order) {
            return [
                'id' => $order->id,
                'order_code' => $order->order_code ?? 'ORD-' . $order->id,
                'customer' => $order->user ? $order->user->name : 'Guest',
                'email' => $order->user ? $order->user->email : '',
                'total_amount' => $order->total_amount,
                'status' => $order->status,
                'date' => $order->created_at->toIso8601String(),
            ];
        })->values();

        $pendingRequestsCount = GateStaffRequest::where('organizer_id', $organizerId)
            ->where('status', 'pending')
            ->count();

        return response()->json([
            'total_events' => $totalEvents,
            'published_events' => $publishedEvents,
            'total_orders' => $totalOrders,
            'total_tickets' => $totalTickets,
            'pending_gate_staff_requests' => $pendingRequestsCount,
            'recent_events' => $recentEvents,
            'recent_orders' => $recentOrders,
        ]);
    }

    public function orders(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'organizer') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $organizerId = $user->id;

        $orders = Order::whereHas('orderItems.ticketType.event', function ($q) use ($organizerId) {
            $q->where('organizer_id', $organizerId);
        })->with(['user', 'orderItems.ticketType.event'])->latest()->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }
}
