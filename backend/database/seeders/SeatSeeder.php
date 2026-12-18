<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\Seat;
use App\Models\TicketType;
use Illuminate\Database\Seeder;

class SeatSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::where('slug', 'boletto-music-festival-2026')->first();
        if (!$event) {
            return;
        }

        // Regular: 5 rows A-E x 10 seats
        $regular = TicketType::where('event_id', $event->id)->where('name', 'Regular')->first();
        if ($regular && !$regular->seats()->exists()) {
            $this->generate($regular, 5, 10);
        }

        // VIP: 3 rows A-C x 8 seats
        $vip = TicketType::where('event_id', $event->id)->where('name', 'VIP')->first();
        if ($vip && !$vip->seats()->exists()) {
            $this->generate($vip, 3, 8);
        }
    }

    private function generate(TicketType $ticketType, int $rows, int $perRow): void
    {
        $now = now();
        $payload = [];

        for ($r = 0; $r < $rows; $r++) {
            $label = chr(65 + $r);
            for ($n = 1; $n <= $perRow; $n++) {
                $payload[] = [
                    'ticket_type_id' => $ticketType->id,
                    'row_label' => $label,
                    'seat_number' => $n,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        Seat::insert($payload);
    }
}
