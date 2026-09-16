<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GateStaffRequest extends Model
{
    protected $table = 'gate_staff_requests';

    protected $fillable = [
        'user_id',
        'organizer_id',
        'reason',
        'status',
        'reviewed_by',
        'reviewed_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function requestEvents()
    {
        return $this->hasMany(GateStaffRequestEvent::class, 'gate_staff_request_id');
    }

    public function events()
    {
        return $this->belongsToMany(Event::class, 'gate_staff_request_events', 'gate_staff_request_id', 'event_id')
            ->withTimestamps();
    }
}
