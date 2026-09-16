<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GateStaffRequest;
use App\Models\GateStaffRequestEvent;
use App\Models\Event;
use App\Models\EventStaff;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GateStaffRequestController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'gate_staff') {
            return response()->json([
                'message' => 'Hanya pengguna dengan role Gate Staff yang dapat mengajukan permohonan akses ke organizer.',
            ], 403);
        }

        $validated = $request->validate([
            'organizer_id' => ['required', 'exists:users,id'],
            'event_ids' => ['required', 'array', 'min:1'],
            'event_ids.*' => ['integer', 'exists:events,id'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $organizer = User::where('id', $validated['organizer_id'])
            ->where('role', 'organizer')
            ->first();

        if (!$organizer) {
            return response()->json([
                'message' => 'Organizer tidak ditemukan atau tidak valid.',
            ], 422);
        }

        // Verify every selected event belongs to the selected organizer
        $eventsCount = Event::where('organizer_id', $organizer->id)
            ->whereIn('id', $validated['event_ids'])
            ->count();

        if ($eventsCount !== count(array_unique($validated['event_ids']))) {
            return response()->json([
                'message' => 'Beberapa event yang dipilih tidak valid atau bukan milik organizer tersebut.',
            ], 422);
        }

        // Prevent inappropriate duplicate pending requests for the same organizer
        $existingPending = GateStaffRequest::where('user_id', $user->id)
            ->where('organizer_id', $organizer->id)
            ->where('status', 'pending')
            ->first();

        if ($existingPending) {
            return response()->json([
                'message' => 'Anda sudah memiliki permohonan pending untuk organizer ini.',
            ], 422);
        }

        $gateStaffRequest = null;

        DB::transaction(function () use ($user, $organizer, $validated, &$gateStaffRequest) {
            $gateStaffRequest = GateStaffRequest::create([
                'user_id' => $user->id,
                'organizer_id' => $organizer->id,
                'reason' => $validated['reason'],
                'status' => 'pending',
            ]);

            foreach ($validated['event_ids'] as $eventId) {
                GateStaffRequestEvent::create([
                    'gate_staff_request_id' => $gateStaffRequest->id,
                    'event_id' => $eventId,
                ]);
            }
        });

        return response()->json([
            'message' => 'Permohonan akses berhasil dikirim ke organizer.',
            'gate_staff_request' => $gateStaffRequest->load(['organizer', 'events']),
        ], 201);
    }

    public function myRequests(Request $request)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'gate_staff') {
            return response()->json([
                'message' => 'Unauthorized.',
            ], 403);
        }

        $requests = GateStaffRequest::with(['organizer', 'events'])
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json([
            'gate_staff_requests' => $requests,
        ]);
    }

    public function organizerRequests(Request $request)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'organizer') {
            return response()->json([
                'message' => 'Unauthorized. Organizer access required.',
            ], 403);
        }

        $requests = GateStaffRequest::with(['user', 'events'])
            ->where('organizer_id', $user->id)
            ->latest()
            ->get();

        return response()->json([
            'gate_staff_requests' => $requests,
        ]);
    }

    public function reviewRequest(Request $request, $id)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'organizer') {
            return response()->json([
                'message' => 'Unauthorized. Organizer access required.',
            ], 403);
        }

        $gateStaffRequest = GateStaffRequest::with(['events', 'user'])
            ->where('id', $id)
            ->where('organizer_id', $user->id)
            ->first();

        if (!$gateStaffRequest) {
            return response()->json([
                'message' => 'Permohonan tidak ditemukan.',
            ], 404);
        }

        if ($gateStaffRequest->status !== 'pending') {
            return response()->json([
                'message' => 'Permohonan ini sudah ditinjau sebelumnya.',
            ], 422);
        }

        $validated = $request->validate([
            'action' => ['required', 'in:approve,reject'],
        ]);

        $action = $validated['action'];

        // Verify every requested event still belongs to the authenticated organizer
        $eventIds = $gateStaffRequest->events->pluck('id')->toArray();
        $validEventsCount = Event::where('organizer_id', $user->id)
            ->whereIn('id', $eventIds)
            ->count();

        if ($validEventsCount !== count($eventIds)) {
            return response()->json([
                'message' => 'Beberapa event pada permohonan ini tidak lagi valid atau bukan milik Anda.',
            ], 422);
        }

        DB::transaction(function () use ($gateStaffRequest, $user, $action, $eventIds) {
            $gateStaffRequest->status = $action === 'approve' ? 'approved' : 'rejected';
            $gateStaffRequest->reviewed_by = $user->id;
            $gateStaffRequest->reviewed_at = now();
            $gateStaffRequest->save();

            if ($action === 'approve') {
                foreach ($eventIds as $eventId) {
                    EventStaff::firstOrCreate([
                        'event_id' => $eventId,
                        'user_id' => $gateStaffRequest->user_id,
                    ]);
                }
            }
        });

        return response()->json([
            'message' => 'Permohonan berhasil ' . ($action === 'approve' ? 'disetujui' : 'ditolak') . '.',
            'gate_staff_request' => $gateStaffRequest->fresh(['user', 'events', 'reviewer']),
        ]);
    }
}
