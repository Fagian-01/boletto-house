<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class MidtransService
{
    protected string $serverKey;
    protected bool $isProduction;

    public function __construct()
    {
        $this->serverKey = (string) config('services.midtrans.server_key');
        $this->isProduction = (bool) config('services.midtrans.is_production', false);
    }

    public function isConfigured(): bool
    {
        return $this->serverKey !== '';
    }

    public function snapBaseUrl(): string
    {
        return $this->isProduction
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';
    }

    /**
     * Create a Snap transaction for an order.
     *
     * @return array{token:string,redirect_url:string}
     */
    public function createSnapTransaction(Order $order, User $user): array
    {
        $order->loadMissing('orderItems.ticketType.event');

        $itemDetails = [];
        foreach ($order->orderItems as $item) {
            $itemDetails[] = [
                'id' => 'TT-' . $item->ticket_type_id,
                'price' => (int) round((float) $item->price),
                'quantity' => (int) $item->quantity,
                'name' => Str::limit($item->ticketType?->name ?? 'Tiket', 40),
            ];
        }

        $payload = [
            'transaction_details' => [
                'order_id' => $order->order_code,
                'gross_amount' => (int) round((float) $order->total_amount),
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $user->name,
                'email' => $user->email,
            ],
            'enabled_payments' => [
                'credit_card', 'bca_va', 'bni_va', 'bri_va', 'mandiri_clickpay',
                'permata_va', 'other_va', 'gopay', 'shopeepay', 'qris',
                'indomaret', 'alfamart',
            ],
            'expiry' => [
                'unit' => 'minute',
                'duration' => 15,
            ],
        ];

        $response = Http::withBasicAuth($this->serverKey, '')
            ->acceptJson()
            ->asJson()
            ->post($this->snapBaseUrl() . '/snap/v1/transactions', $payload);

        if ($response->failed()) {
            $body = $response->json();
            $message = $body['error_messages'][0] ?? $body['message'] ?? 'Gagal membuat transaksi Midtrans.';
            throw new \RuntimeException($message);
        }

        $data = $response->json();

        return [
            'token' => $data['token'],
            'redirect_url' => $data['redirect_url'],
        ];
    }

    /**
     * Verify a Midtrans webhook notification signature.
     */
    public function verifySignature(array $payload): bool
    {
        $orderId = $payload['order_id'] ?? '';
        $statusCode = $payload['status_code'] ?? '';
        $grossAmount = $payload['gross_amount'] ?? '';

        $signature = sha1($orderId . $statusCode . $grossAmount . $this->serverKey);

        return hash_equals($signature, (string) ($payload['signature_key'] ?? ''));
    }
}
