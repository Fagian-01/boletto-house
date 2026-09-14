<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        $organizer = User::where('email', 'organizer@boletto.test')->first();

        Event::create([
            'organizer_id' => $organizer->id,
            'title' => 'Boletto Music Festival 2026',
            'slug' => Str::slug('Boletto Music Festival 2026'),
            'description' => 'Event musik untuk testing sistem ticketing Boletto House.',
            'location' => 'Cianjur Convention Hall',
            'event_date' => '2026-12-20 19:00:00',
            'poster' => null,
            'status' => 'published',
        ]);
    }
}