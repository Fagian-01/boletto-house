<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'organizer_id',
        'title',
        'slug',
        'description',
        'location',
        'event_date',
        'poster',
        'status',
    ];

    protected $casts = [
        'event_date' => 'datetime',
    ];

    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function ticketTypes()
    {
        return $this->hasMany(TicketType::class);
    }

    public function orderItems(): \Illuminate\Database\Eloquent\Relations\HasManyThrough
    {
        return $this->hasManyThrough(OrderItem::class, TicketType::class, 'event_id', 'ticket_type_id');
    }

    public function eventStaff()
    {
        return $this->hasMany(EventStaff::class);
    }

    public function gateStaffRequestEvents()
    {
        return $this->hasMany(GateStaffRequestEvent::class);
    }
}