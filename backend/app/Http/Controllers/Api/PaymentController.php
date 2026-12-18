<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * Create/refresh a Midtrans Snap transaction for the given order.
     */
    public function createSnapTransaction(Request $request, Order $order, MidtransService $midtrans)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu tidak memiliki akses ke order ini.'], 403);
        }

        if ($order->status !== 'pending') {
            return response()->json(['message' => 'Order ini tidak dapat dibayar.'], 422);
        }

        if ($order->expires_at && now()->gt($order->expires_at)) {
            return response()->json(['message' => 'Order sudah expired.'], 422);
        }

        if (!$midtrans->isConfigured()) {
            return response()->json([
                'message' => 'Pembayaran Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY di .env backend.',
            ], 503);
        }

        try {
            $snap = $midtrans->createSnapTransaction($order, $request->user());
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        }

        $order->update([
            'payment_token' => $snap['token'],
            'payment_url' => $snap['redirect_url'],
        ]);

        return response()->json([
            'message' => 'Transaksi pembayaran dibuat.',
            'token' => $snap['token'],
            'redirect_url' => $snap['redirect_url'],
            'order' => $order->fresh(),
        ]);
    }

    /**
     * Midtrans HTTP notification (webhook). No auth middleware: signature verified.
     */
    public function webhook(Request $request, MidtransService $midtrans)
    {
        $payload = $request->all();

        if (!$midtrans->verifySignature($payload)) {
            return response()->json(['message' => 'Invalid signature.'], 403);
        }

        $order = Order::where('order_code', $payload['order_id'] ?? '')->first();
        if (!$order) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        $transactionStatus = $payload['transaction_status'] ?? '';
        $fraudStatus = $payload['fraud_status'] ?? null;
        $paymentType = $payload['payment_type'] ?? null;

        $isSuccess = in_array($transactionStatus, ['capture', 'settlement'], true)
            && ($fraudStatus === null || $fraudStatus === 'accept');

        if ($isSuccess) {
            if ($order->status === 'pending') {
                self::settleOrder($order, $paymentType);
            }
        } elseif (in_array($transactionStatus, ['deny', 'cancel', 'expire', 'failure'], true)) {
            if ($order->status === 'pending') {
                self::expireOrder($order);
            }
        }

        return response()->json(['message' => 'Notification processed.']);
    }

    /**
     * Mark an order as paid and issue its tickets (optionally with seats).
     */
    public static function settleOrder(Order $order, ?string $paymentMethod = null): void
    {
        DB::transaction(function () use ($order, $paymentMethod) {
            $order->update([
                'status' => 'completed',
                'payment_status' => 'paid',
                'payment_method' => $paymentMethod,
                'paid_at' => now(),
            ]);

            $order->load('orderItems');

            foreach ($order->orderItems as $orderItem) {
                $seats = \App\Models\SeatReservation::where('order_item_id', $orderItem->id)
                    ->where('order_id', $order->id)
                    ->with('seat')
                    ->get()
                    ->pluck('seat')
                    ->filter()
                    ->values();

                for ($i = 0; $i < $orderItem->quantity; $i++) {
                    $seat = $seats[$i] ?? null;

                    $orderItem->tickets()->create([
                        'seat_id' => $seat?->id,
                        'ticket_code' => 'TKT-' . strtoupper(\Illuminate\Support\Str::random(10)),
                        'qr_token' => (string) \Illuminate\Support\Str::uuid(),
                        'status' => 'valid',
                    ]);
                }
            }

            \App\Models\SeatReservation::where('order_id', $order->id)->delete();
        });
    }

    /**
     * Expire an unpaid order and release its reserved seats + sold counter.
     */
    public static function expireOrder(Order $order): void
    {
        DB::transaction(function () use ($order) {
            $order->load('orderItems');

            $released = \App\Models\SeatReservation::where('order_id', $order->id)->delete();

            if ($released > 0) {
                foreach ($order->orderItems as $orderItem) {
                    \App\Models\TicketType::where('id', $orderItem->ticket_type_id)
                        ->where('sold', '>=', $orderItem->quantity)
                        ->decrement('sold', $orderItem->quantity);
                }
            }

            $order->update([
                'status' => 'expired',
                'payment_status' => 'expired',
            ]);
        });
    }

    /**
     * Release reservations that have passed their expiry time.
     */
    public static function releaseExpiredReservations(): int
    {
        $expiredOrderIds = \App\Models\SeatReservation::where('expires_at', '<=', now())
            ->pluck('order_id')
            ->unique();

        foreach ($expiredOrderIds as $orderId) {
            $order = Order::find($orderId);
            if ($order && $order->status === 'pending') {
                self::expireOrder($order);
            }
        }

        return $expiredOrderIds->count();
    }
}
