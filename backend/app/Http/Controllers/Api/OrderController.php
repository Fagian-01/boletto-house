<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Seat;
use App\Models\SeatReservation;
use App\Models\TicketType;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        PaymentController::releaseExpiredReservations();

        $orders = Order::with('orderItems.ticketType.event', 'orderItems.tickets.seat')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }

    public function store(Request $request)
    {
        PaymentController::releaseExpiredReservations();

        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.ticket_type_id' => ['required', 'integer', 'exists:ticket_types,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.seat_ids' => ['nullable', 'array'],
            'items.*.seat_ids.*' => ['integer', 'exists:seats,id'],
        ]);

        $order = DB::transaction(function () use ($validated, $request) {

            $totalAmount = 0;
            $orderItems = [];
            $seatAssignments = []; // item index => [seat ids]

            foreach ($validated['items'] as $index => $item) {
                $ticketType = TicketType::lockForUpdate()->find($item['ticket_type_id']);

                $availableQuota = $ticketType->quota - $ticketType->sold;

                if ($item['quantity'] > $availableQuota) {
                    abort(response()->json([
                        'message' => "Tiket {$ticketType->name} tidak mencukupi.",
                        'available_quota' => $availableQuota,
                    ], 422));
                }

                if ($ticketType->sale_start && now()->lt($ticketType->sale_start)) {
                    abort(response()->json([
                        'message' => "Penjualan tiket {$ticketType->name} belum dimulai.",
                    ], 422));
                }

                if ($ticketType->sale_end && now()->gt($ticketType->sale_end)) {
                    abort(response()->json([
                        'message' => "Penjualan tiket {$ticketType->name} sudah berakhir.",
                    ], 422));
                }

                $seatIds = array_values(array_unique($item['seat_ids'] ?? []));
                $hasSeatMap = $ticketType->seats()->exists();

                if ($hasSeatMap) {
                    if (count($seatIds) !== (int) $item['quantity']) {
                        abort(response()->json([
                            'message' => "Pilih {$item['quantity']} kursi untuk tiket {$ticketType->name}.",
                        ], 422));
                    }

                    $seats = Seat::whereIn('id', $seatIds)
                        ->where('ticket_type_id', $ticketType->id)
                        ->lockForUpdate()
                        ->get();

                    if ($seats->count() !== count($seatIds)) {
                        abort(response()->json([
                            'message' => "Kursi yang dipilih tidak valid untuk tiket {$ticketType->name}.",
                        ], 422));
                    }

                    $takenByTicket = \App\Models\Ticket::whereIn('seat_id', $seatIds)->exists();
                    $takenByReservation = SeatReservation::whereIn('seat_id', $seatIds)
                        ->where('expires_at', '>', now())
                        ->exists();

                    if ($takenByTicket || $takenByReservation) {
                        abort(response()->json([
                            'message' => 'Salah satu kursi yang dipilih sudah terisi. Silakan pilih kursi lain.',
                        ], 422));
                    }
                } elseif (count($seatIds) > 0) {
                    abort(response()->json([
                        'message' => "Tiket {$ticketType->name} tidak menggunakan denah kursi.",
                    ], 422));
                }

                $price = $ticketType->price;
                $subtotal = $price * $item['quantity'];

                $totalAmount += $subtotal;

                $orderItems[] = [
                    'ticket_type_id' => $ticketType->id,
                    'quantity' => $item['quantity'],
                    'price' => $price,
                    'subtotal' => $subtotal,
                ];

                $seatAssignments[$index] = $seatIds;
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'order_code' => 'ORD-' . strtoupper(Str::random(10)),
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'payment_status' => 'pending',
                'expires_at' => now()->addMinutes(15),
            ]);

            foreach ($orderItems as $index => $item) {
                $orderItem = $order->orderItems()->create($item);

                TicketType::where('id', $item['ticket_type_id'])
                    ->increment('sold', $item['quantity']);

                foreach ($seatAssignments[$index] as $seatId) {
                    SeatReservation::create([
                        'seat_id' => $seatId,
                        'order_id' => $order->id,
                        'order_item_id' => $orderItem->id,
                        'expires_at' => $order->expires_at,
                    ]);
                }
            }

            return $order;
        });

        return response()->json([
            'message' => 'Order berhasil dibuat.',
            'order' => $order->load('orderItems.ticketType.event', 'orderItems.tickets', 'seatReservations.seat'),
        ], 201);
    }

    /**
     * Manual/demo payment (only allowed when Midtrans is not configured).
     */
    public function pay(Request $request, Order $order, MidtransService $midtrans)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke order ini.',
            ], 403);
        }

        if ($order->status !== 'pending') {
            return response()->json([
                'message' => 'Order ini tidak dapat dibayar.',
            ], 422);
        }

        if ($order->expires_at && now()->gt($order->expires_at)) {
            PaymentController::expireOrder($order);

            return response()->json([
                'message' => 'Order sudah expired.',
            ], 422);
        }

        if ($midtrans->isConfigured()) {
            return response()->json([
                'message' => 'Pembayaran menggunakan Midtrans. Buat transaksi Snap terlebih dahulu.',
            ], 422);
        }

        PaymentController::settleOrder($order, 'manual');

        return response()->json([
            'message' => 'Pembayaran berhasil.',
            'order' => $order->fresh()->load(
                'orderItems.ticketType.event',
                'orderItems.tickets.seat'
            ),
        ]);
    }

    public function show(Request $request, Order $order)
    {
        PaymentController::releaseExpiredReservations();

        if ($order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke order ini.',
            ], 403);
        }

        return response()->json([
            'order' => $order->load(
                'orderItems.ticketType.event',
                'orderItems.tickets.seat',
                'seatReservations.seat'
            ),
        ]);
    }
}
