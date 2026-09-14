<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\TicketType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with('orderItems.ticketType.event')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'orders' => $orders,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.ticket_type_id' => ['required', 'integer', 'exists:ticket_types,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $order = DB::transaction(function () use ($validated, $request) {

            $totalAmount = 0;
            $orderItems = [];

            foreach ($validated['items'] as $item) {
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

                $price = $ticketType->price;
                $subtotal = $price * $item['quantity'];

                $totalAmount += $subtotal;

                $orderItems[] = [
                    'ticket_type_id' => $ticketType->id,
                    'quantity' => $item['quantity'],
                    'price' => $price,
                    'subtotal' => $subtotal,
                ];
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'order_code' => 'ORD-' . strtoupper(Str::random(10)),
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'payment_status' => 'pending',
                'expires_at' => now()->addMinutes(15),
            ]);

            foreach ($orderItems as $item) {
                $order->orderItems()->create($item);

                TicketType::where('id', $item['ticket_type_id'])
                    ->increment('sold', $item['quantity']);
            }

            return $order;
        });

        return response()->json([
            'message' => 'Order berhasil dibuat.',
            'order' => $order->load('orderItems.ticketType.event'),
        ], 201);
    }

    public function pay(Request $request, Order $order)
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
        $order->update([
            'status' => 'expired',
            'payment_status' => 'expired',
        ]);

        return response()->json([
            'message' => 'Order sudah expired.',
        ], 422);
    }

    DB::transaction(function () use ($order) {

        $order->update([
            'status' => 'completed',
            'payment_status' => 'paid',
        ]);

        foreach ($order->orderItems as $orderItem) {

            for ($i = 0; $i < $orderItem->quantity; $i++) {

                $orderItem->tickets()->create([
                    'ticket_code' => 'TKT-' . strtoupper(Str::random(10)),
                    'qr_token' => (string) Str::uuid(),
                    'status' => 'valid',
                ]);
            }
        }
    });

        return response()->json([
            'message' => 'Pembayaran berhasil.',
            'order' => $order->fresh()->load(
                'orderItems.ticketType.event',
                'orderItems.tickets'
            ),
        ]);
    }

    public function show(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke order ini.',
            ], 403);
        }

        return response()->json([
            'order' => $order->load('orderItems.ticketType.event'),
        ]);
    }
}