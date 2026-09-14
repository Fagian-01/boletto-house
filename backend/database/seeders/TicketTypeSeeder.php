<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Database\Seeder;

class TicketTypeSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::where(
            'slug',
            'boletto-music-festival-2026'
        )->first();

        TicketType::create([
            'event_id' => $event->id,
            'name' => 'Regular',
            'description' => 'Tiket masuk area regular.',
            'price' => 150000,
            'quota' => 500,
            'sold' => 0,
            'sale_start' => '2026-09-15 00:00:00',
            'sale_end' => '2026-12-20 18:00:00',
        ]);

        TicketType::create([
            'event_id' => $event->id,
            'name' => 'VIP',
            'description' => 'Tiket masuk area VIP.',
            'price' => 300000,
            'quota' => 100,
            'sold' => 0,
            'sale_start' => '2026-09-15 00:00:00',
            'sale_end' => '2026-12-20 18:00:00',
        ]);
    }
}