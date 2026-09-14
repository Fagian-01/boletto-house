<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\EventStaff;
use App\Models\User;
use Illuminate\Database\Seeder;

class EventStaffSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::where(
            'slug',
            'boletto-music-festival-2026'
        )->first();

        $staff = User::where(
            'email',
            'staff@boletto.test'
        )->first();

        EventStaff::create([
            'event_id' => $event->id,
            'user_id' => $staff->id,
        ]);
    }
}