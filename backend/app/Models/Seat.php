<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Seat extends Model
{
    protected $fillable = [
        'ticket_type_id',
        'row_label',
        'seat_number',
    ];

    protected $appends = ['label'];

    public function getLabelAttribute(): string
    {
        return $this->row_label . $this->seat_number;
    }

    public function ticketType()
    {
        return $this->belongsTo(TicketType::class);
    }

    public function reservation()
    {
        return $this->hasOne(SeatReservation::class);
    }

    public function ticket()
    {
        return $this->hasOne(Ticket::class);
    }

    public function label(): string
    {
        return $this->row_label . $this->seat_number;
    }
}
