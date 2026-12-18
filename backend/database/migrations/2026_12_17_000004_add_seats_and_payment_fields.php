<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->foreignId('seat_id')
                ->nullable()
                ->after('order_item_id')
                ->constrained('seats')
                ->nullOnDelete();
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_token')->nullable()->after('payment_status');
            $table->string('payment_url')->nullable()->after('payment_token');
            $table->string('payment_method')->nullable()->after('payment_url');
            $table->timestamp('paid_at')->nullable()->after('payment_method');
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('seat_id');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['payment_token', 'payment_url', 'payment_method', 'paid_at']);
        });
    }
};
