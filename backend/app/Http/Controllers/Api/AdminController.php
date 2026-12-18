<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\GateStaffRequest;
use App\Models\Order;
use App\Models\RoleRequest;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    private const ROLES = ['customer', 'organizer', 'gate_staff', 'platform_admin'];
    private const EVENT_STATUSES = ['draft', 'published', 'cancelled', 'finished'];
    private const ORDER_STATUSES = ['pending', 'completed', 'cancelled', 'expired'];
    private const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'expired'];
    private const ROLE_REQUEST_STATUSES = ['pending', 'approved', 'rejected'];

    // ─── Overview ───────────────────────────────────────────────────────────

    public function dashboard(Request $request)
    {
        $pendingRoleRequests = RoleRequest::with('user')
            ->where('status', 'pending')
            ->latest()
            ->get()
            ->map(fn (RoleRequest $req) => $this->formatRoleRequest($req))
            ->values();

        $recentEvents = Event::with('organizer')
            ->latest()
            ->take(5)
            ->get()
            ->map(function (Event $event) {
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
            ->map(function (Order $order) {
                return [
                    'id' => $order->id,
                    'order_code' => $order->order_code ?? 'ORD-' . $order->id,
                    'customer' => $order->user ? $order->user->name : 'Guest',
                    'email' => $order->user ? $order->user->email : '',
                    'total_amount' => (float) $order->total_amount,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'date' => $order->created_at->toIso8601String(),
                ];
            });

        return response()->json([
            'total_users' => User::count(),
            'total_customers' => User::where('role', 'customer')->count(),
            'total_organizers' => User::where('role', 'organizer')->count(),
            'total_gate_staff' => User::where('role', 'gate_staff')->count(),
            'total_admins' => User::where('role', 'platform_admin')->count(),
            'total_events' => Event::count(),
            'published_events' => Event::where('status', 'published')->count(),
            'total_orders' => Order::count(),
            'paid_orders' => Order::where('payment_status', 'paid')->count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'total_tickets' => Ticket::count(),
            'checked_in_tickets' => Ticket::where('status', 'used')->count(),
            'total_revenue' => (float) Order::where('payment_status', 'paid')->sum('total_amount'),
            'revenue_this_month' => (float) Order::where('payment_status', 'paid')
                ->whereBetween('paid_at', [now()->startOfMonth(), now()->endOfMonth()])
                ->sum('total_amount'),
            'pending_role_requests_count' => RoleRequest::where('status', 'pending')->count(),
            'pending_gate_staff_requests' => GateStaffRequest::where('status', 'pending')->count(),
            'pending_role_requests' => $pendingRoleRequests,
            'recent_events' => $recentEvents,
            'recent_orders' => $recentOrders,
        ]);
    }

    // ─── Users & Roles ──────────────────────────────────────────────────────

    public function users(Request $request)
    {
        $query = User::query()->withCount(['events', 'orders']);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $role = $request->query('role');
        if (is_string($role) && in_array($role, self::ROLES, true)) {
            $query->where('role', $role);
        }

        $paginator = $query->latest()->paginate($this->perPage($request));

        $roleCounts = User::select('role', DB::raw('COUNT(*) as total'))
            ->groupBy('role')
            ->pluck('total', 'role');

        return response()->json([
            'users' => collect($paginator->items())->map(function (User $user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar' => $user->avatar,
                    'google_linked' => !empty($user->google_id),
                    'events_count' => (int) $user->events_count,
                    'orders_count' => (int) $user->orders_count,
                    'created_at' => $user->created_at?->toIso8601String(),
                ];
            })->all(),
            'role_counts' => [
                'customer' => (int) ($roleCounts['customer'] ?? 0),
                'organizer' => (int) ($roleCounts['organizer'] ?? 0),
                'gate_staff' => (int) ($roleCounts['gate_staff'] ?? 0),
                'platform_admin' => (int) ($roleCounts['platform_admin'] ?? 0),
            ],
            'meta' => $this->paginateMeta($paginator),
        ]);
    }

    public function updateUser(Request $request, User $user)
    {
        $validated = $request->validate([
            'role' => ['required', 'in:' . implode(',', self::ROLES)],
        ]);

        $newRole = $validated['role'];

        if ($newRole === $user->role) {
            return response()->json(['message' => 'Role pengguna tidak berubah.'], 422);
        }

        if ($user->id === $request->user()->id && $newRole !== 'platform_admin') {
            return response()->json(['message' => 'Kamu tidak dapat menurunkan role akun kamu sendiri.'], 422);
        }

        if ($user->role === 'platform_admin' && $newRole !== 'platform_admin'
            && User::where('role', 'platform_admin')->count() <= 1) {
            return response()->json(['message' => 'Minimal harus ada satu platform admin di platform.'], 422);
        }

        $user->update(['role' => $newRole]);

        return response()->json([
            'message' => "Role {$user->name} berhasil diubah menjadi {$newRole}.",
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function destroyUser(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Kamu tidak dapat menghapus akun kamu sendiri.'], 422);
        }

        if ($user->role === 'platform_admin' && User::where('role', 'platform_admin')->count() <= 1) {
            return response()->json(['message' => 'Minimal harus ada satu platform admin di platform.'], 422);
        }

        if ($user->orders()->exists()) {
            return response()->json([
                'message' => 'Akun ini memiliki riwayat order. Demi integritas data transaksi, akun tidak dapat dihapus.',
            ], 422);
        }

        if ($user->events()->exists()) {
            return response()->json([
                'message' => 'Akun ini masih memiliki event. Hapus event terlebih dahulu sebelum menghapus akun.',
            ], 422);
        }

        $name = $user->name;
        $user->delete();

        return response()->json(['message' => "Akun {$name} berhasil dihapus."]);
    }

    // ─── Role Requests ──────────────────────────────────────────────────────

    public function roleRequests(Request $request)
    {
        $query = RoleRequest::with(['user', 'reviewer']);

        $status = $request->query('status');
        if (is_string($status) && in_array($status, self::ROLE_REQUEST_STATUSES, true)) {
            $query->where('status', $status);
        }

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $paginator = $query->latest()->paginate($this->perPage($request));

        $counts = RoleRequest::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        return response()->json([
            'role_requests' => collect($paginator->items())
                ->map(fn (RoleRequest $req) => $this->formatRoleRequest($req))
                ->all(),
            'counts' => [
                'pending' => (int) ($counts['pending'] ?? 0),
                'approved' => (int) ($counts['approved'] ?? 0),
                'rejected' => (int) ($counts['rejected'] ?? 0),
                'all' => RoleRequest::count(),
            ],
            'meta' => $this->paginateMeta($paginator),
        ]);
    }

    public function updateRoleRequest(Request $request, $id)
    {
        $roleRequest = RoleRequest::with('user')->findOrFail($id);
        $action = $request->input('action');

        if (!in_array($action, ['approve', 'reject'], true)) {
            return response()->json(['message' => 'Aksi tidak valid.'], 400);
        }

        if ($roleRequest->status !== 'pending') {
            return response()->json(['message' => 'Permohonan ini sudah ditinjau sebelumnya.'], 422);
        }

        if ($action === 'approve') {
            DB::transaction(function () use ($roleRequest, $request) {
                $roleRequest->update([
                    'status' => 'approved',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);

                $targetUser = $roleRequest->user;
                if ($targetUser) {
                    $targetUser->update(['role' => $roleRequest->requested_role]);
                }
            });

            return response()->json(['message' => 'Permohonan disetujui. Role pengguna sudah diperbarui.']);
        }

        $roleRequest->update([
            'status' => 'rejected',
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return response()->json(['message' => 'Permohonan ditolak.']);
    }

    // ─── Events Monitor ─────────────────────────────────────────────────────

    public function events(Request $request)
    {
        $query = Event::with(['organizer', 'ticketTypes'])
            ->withCount('ticketTypes')
            ->withSum(['orderItems as revenue' => function ($q) {
                $q->whereHas('order', fn ($q2) => $q2->where('payment_status', 'paid'));
            }], 'subtotal');

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%")
                    ->orWhereHas('organizer', fn ($q2) => $q2->where('name', 'like', "%{$search}%"));
            });
        }

        $status = $request->query('status');
        if (is_string($status) && in_array($status, self::EVENT_STATUSES, true)) {
            $query->where('status', $status);
        }

        $paginator = $query->latest()->paginate($this->perPage($request));

        $statusCounts = Event::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        return response()->json([
            'events' => collect($paginator->items())->map(function (Event $event) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'organizer' => $event->organizer?->name ?? 'Unknown',
                    'organizer_email' => $event->organizer?->email,
                    'location' => $event->location,
                    'date' => $event->event_date?->toIso8601String(),
                    'status' => $event->status,
                    'poster' => $event->poster,
                    'created_at' => $event->created_at?->toIso8601String(),
                    'ticket_types' => $event->ticketTypes->map(fn ($ticketType) => [
                        'id' => $ticketType->id,
                        'name' => $ticketType->name,
                        'price' => (float) $ticketType->price,
                        'quota' => (int) $ticketType->quota,
                        'sold' => (int) $ticketType->sold,
                    ])->all(),
                    'tickets_sold' => (int) $event->ticketTypes->sum('sold'),
                    'quota_total' => (int) $event->ticketTypes->sum('quota'),
                    'revenue' => (float) ($event->revenue ?? 0),
                ];
            })->all(),
            'status_counts' => [
                'draft' => (int) ($statusCounts['draft'] ?? 0),
                'published' => (int) ($statusCounts['published'] ?? 0),
                'cancelled' => (int) ($statusCounts['cancelled'] ?? 0),
                'finished' => (int) ($statusCounts['finished'] ?? 0),
                'all' => Event::count(),
            ],
            'meta' => $this->paginateMeta($paginator),
        ]);
    }

    public function updateEventStatus(Request $request, Event $event)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:' . implode(',', self::EVENT_STATUSES)],
        ]);

        $event->update(['status' => $validated['status']]);

        return response()->json([
            'message' => 'Status event berhasil diperbarui.',
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'status' => $event->status,
            ],
        ]);
    }

    // ─── Orders & Payments ──────────────────────────────────────────────────

    public function orders(Request $request)
    {
        $query = Order::with(['user', 'orderItems.ticketType.event']);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('order_code', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($q2) use ($search) {
                        $q2->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $status = $request->query('status');
        if (is_string($status) && in_array($status, self::ORDER_STATUSES, true)) {
            $query->where('status', $status);
        }

        $paymentStatus = $request->query('payment_status');
        if (is_string($paymentStatus) && in_array($paymentStatus, self::PAYMENT_STATUSES, true)) {
            $query->where('payment_status', $paymentStatus);
        }

        $paginator = $query->latest()->paginate($this->perPage($request));

        return response()->json([
            'orders' => collect($paginator->items())->map(function (Order $order) {
                return [
                    'id' => $order->id,
                    'order_code' => $order->order_code,
                    'customer' => $order->user?->name ?? 'Guest',
                    'email' => $order->user?->email ?? '',
                    'total_amount' => (float) $order->total_amount,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'payment_method' => $order->payment_method,
                    'paid_at' => $order->paid_at?->toIso8601String(),
                    'expires_at' => $order->expires_at?->toIso8601String(),
                    'date' => $order->created_at?->toIso8601String(),
                    'items' => $order->orderItems->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'event' => $item->ticketType?->event?->title ?? '-',
                            'ticket_type' => $item->ticketType?->name ?? '-',
                            'quantity' => (int) $item->quantity,
                            'price' => (float) $item->price,
                            'subtotal' => (float) $item->subtotal,
                        ];
                    })->all(),
                    'items_count' => (int) $order->orderItems->sum('quantity'),
                ];
            })->all(),
            'summary' => [
                'total_revenue' => (float) Order::where('payment_status', 'paid')->sum('total_amount'),
                'paid_orders' => Order::where('payment_status', 'paid')->count(),
                'pending_orders' => Order::where('status', 'pending')->count(),
                'total_orders' => Order::count(),
            ],
            'meta' => $this->paginateMeta($paginator),
        ]);
    }

    public function cancelOrder(Request $request, Order $order)
    {
        if ($order->status !== 'pending') {
            return response()->json([
                'message' => 'Hanya order berstatus pending yang dapat dibatalkan.',
            ], 422);
        }

        PaymentController::expireOrder($order);

        return response()->json([
            'message' => 'Order dibatalkan dan kursi yang ditahan sudah dilepas.',
        ]);
    }

    // ─── Helpers ────────────────────────────────────────────────────────────

    private function formatRoleRequest(RoleRequest $req): array
    {
        return [
            'id' => $req->id,
            'user_id' => $req->user_id,
            'user' => $req->user?->name ?? 'Pengguna tidak ditemukan',
            'email' => $req->user?->email ?? '',
            'current_role' => $req->user?->role ?? 'unknown',
            'requested_role' => $req->requested_role,
            'reason' => $req->reason,
            'status' => $req->status,
            'date' => $req->created_at?->toIso8601String(),
            'reviewer' => $req->reviewer?->name,
            'reviewed_at' => $req->reviewed_at?->toIso8601String(),
        ];
    }

    private function perPage(Request $request): int
    {
        return min(50, max(5, (int) $request->query('per_page', 10)));
    }

    private function paginateMeta(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'from' => $paginator->firstItem(),
            'to' => $paginator->lastItem(),
        ];
    }
}
