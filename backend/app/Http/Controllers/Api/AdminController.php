<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Event;
use App\Models\Order;
use App\Models\Ticket;
use App\Models\RoleRequest;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'platform_admin') {
            return response()->json(['message' => 'Unauthorized. Admin access required.'], 403);
        }

        $totalUsers = User::count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalOrganizers = User::where('role', 'organizer')->count();
        $totalGateStaff = User::where('role', 'gate_staff')->count();

        $totalEvents = Event::count();
        $publishedEvents = Event::where('status', 'published')->count();

        $totalOrders = Order::count();
        $totalTickets = Ticket::count();

        $pendingRoleRequests = RoleRequest::with('user')
            ->where('status', 'pending')
            ->latest()
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'user' => $req->user ? $req->user->name : 'Unknown',
                    'email' => $req->user ? $req->user->email : '',
                    'requested_role' => $req->requested_role,
                    'status' => $req->status,
                    'date' => $req->created_at->toIso8601String(),
                ];
            });

        $recentEvents = Event::with('organizer')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'organizer' => $event->organizer ? $event->organizer->name : 'Unknown',
                    'location' => $event->location,
                    'date' => $event->event_date,
                    'status' => $event->status,
                ];
            });

        $recentOrders = Order::with('user')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_code' => $order->order_code ?? 'ORD-' . $order->id,
                    'customer' => $order->user ? $order->user->name : 'Guest',
                    'email' => $order->user ? $order->user->email : '',
                    'total_amount' => $order->total_amount,
                    'status' => $order->status,
                    'date' => $order->created_at->toIso8601String(),
                ];
            });

        return response()->json([
            'total_users' => $totalUsers,
            'total_customers' => $totalCustomers,
            'total_organizers' => $totalOrganizers,
            'total_gate_staff' => $totalGateStaff,
            'total_events' => $totalEvents,
            'published_events' => $publishedEvents,
            'total_orders' => $totalOrders,
            'total_tickets' => $totalTickets,
            'pending_role_requests' => $pendingRoleRequests,
            'recent_events' => $recentEvents,
            'recent_orders' => $recentOrders,
        ]);
    }

    public function roleRequests(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'platform_admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $requests = RoleRequest::with('user')->latest()->get();
        return response()->json($requests);
    }

    public function updateRoleRequest(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'platform_admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $roleRequest = RoleRequest::findOrFail($id);
        $action = $request->input('action'); // 'approve' or 'reject'

        if ($action === 'approve') {
            \Illuminate\Support\Facades\DB::transaction(function () use ($roleRequest, $user) {
                $roleRequest->status = 'approved';
                $roleRequest->reviewed_by = $user->id;
                $roleRequest->reviewed_at = now();
                $roleRequest->save();

                // Update user role
                $targetUser = $roleRequest->user;
                if ($targetUser) {
                    $targetUser->role = $roleRequest->requested_role;
                    $targetUser->save();
                }
            });
        } elseif ($action === 'reject') {
            $roleRequest->status = 'rejected';
            $roleRequest->reviewed_by = $user->id;
            $roleRequest->reviewed_at = now();
            $roleRequest->save();
        } else {
            return response()->json(['message' => 'Invalid action'], 400);
        }

        return response()->json(['message' => 'Role request updated successfully', 'role_request' => $roleRequest]);
    }
}
