<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $customer = User::where(
            'email',
            'customer@boletto.test'
        )->first();

        Order::create([
            'user_id' => $customer->id,
            'order_code' => 'ORD-2026-0001',
            'total_amount' => 600000,
            'status' => 'completed',
            'payment_status' => 'paid',
            'expires_at' => null,
        ]);
    }
}