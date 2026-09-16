<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GateStaffRequestEvent extends Model
{
    protected $table = 'gate_staff_request_events';

    protected $fillable = [
        'gate_staff_request_id',
        'event_id',
    ];

    public function gateStaffRequest()
    {
        return $this->belongsTo(GateStaffRequest::class, 'gate_staff_request_id');
    }

    public function event()
    {
        return $this->belongsTo(Event::class, 'event_id');
    }
}
