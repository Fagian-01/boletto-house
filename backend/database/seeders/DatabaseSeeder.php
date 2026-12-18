<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
    // data platform admin
    User::create([
        'name' => 'Boletto Admin',
        'email' => 'admin@boletto.test',
        'password' => Hash::make('password'),
        'role' => 'platform_admin',
    ]);

    // data organizer
    User::create([
        'name' => 'Boletto Organizer',
        'email' => 'organizer@boletto.test',
        'password' => Hash::make('password'),
        'role' => 'organizer',
    ]);

    // data gate staff
    User::create([
        'name' => 'Boletto Gate Staff',
        'email' => 'staff@boletto.test',
        'password' => Hash::make('password'),
        'role' => 'gate_staff',
    ]);

    // data customer
    User::create([
        'name' => 'Boletto Customer',
        'email' => 'customer@boletto.test',
        'password' => Hash::make('password'),
        'role' => 'customer',
    ]);

    $this->call([
    EventSeeder::class,
    TicketTypeSeeder::class,
    EventStaffSeeder::class,
    OrderSeeder::class,
    SeatSeeder::class,
    ]);
    }
}