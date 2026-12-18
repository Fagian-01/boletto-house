<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'google_id',
        'avatar',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function roleRequests()
    {
        return $this->hasMany(RoleRequest::class);
    }

    public function events()
    {
        return $this->hasMany(Event::class, 'organizer_id');
    }

    public function eventStaff()
    {
        return $this->hasMany(EventStaff::class);
    }

    public function receivedGateStaffRequests()
    {
        return $this->hasMany(GateStaffRequest::class, 'organizer_id');
    }

    public function gateStaffRequestEvents()
    {
        return $this->hasMany(GateStaffRequestEvent::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function reviewedRoleRequests()
    {
        return $this->hasMany(RoleRequest::class, 'reviewed_by');
    }

    public function checkedInTickets()
    {
        return $this->hasMany(Ticket::class, 'checked_in_by');
    }
}