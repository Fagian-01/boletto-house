<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CheckInController extends Controller
{
    public function checkIn(Request $request)
    {
        $validated = $request->validate([
            'qr_token' => ['required', 'string'],
        ]);

        $ticket = Ticket::with([
            'orderItem.ticketType.event',
        ])
            ->where('qr_token', $validated['qr_token'])
            ->first();

        if (!$ticket) {
            return response()->json([
                'message' => 'Tiket tidak ditemukan.',
            ], 404);
        }

        if ($ticket->status !== 'valid') {
            return response()->json([
                'message' => 'Tiket sudah digunakan atau tidak valid.',
                'status' => $ticket->status,
            ], 422);
        }

        $event = $ticket->orderItem->ticketType->event;

        $isStaffAssigned = $event->eventStaff()
            ->where('user_id', $request->user()->id)
            ->exists();

        if (!$isStaffAssigned) {
            return response()->json([
                'message' => 'Kamu tidak terdaftar sebagai gate staff untuk event ini.',
            ], 403);
        }

        DB::transaction(function () use ($ticket, $request) {
            $ticket->update([
                'status' => 'used',
                'checked_in_at' => now(),
                'checked_in_by' => $request->user()->id,
            ]);
        });

        return response()->json([
            'message' => 'Check-in berhasil.',
            'ticket' => $ticket->fresh()->load([
                'orderItem.ticketType.event',
                'checkedInBy',
            ]),
        ]);
    }

    public function history(Request $request)
    {
        $user = $request->user();

        $tickets = Ticket::with([
            'orderItem.order.user',
            'orderItem.ticketType.event',
            'checkedInBy',
        ])
            ->where('checked_in_by', $user->id)
            ->where('status', 'used')
            ->whereNotNull('checked_in_at')
            ->orderBy('checked_in_at', 'desc')
            ->get();

        return response()->json([
            'tickets' => $tickets,
        ]);
    }
}
