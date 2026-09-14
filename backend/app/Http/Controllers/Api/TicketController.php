<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $tickets = Ticket::with([
            'orderItem.ticketType.event',
            'orderItem.order',
        ])
            ->whereHas('orderItem.order', function ($query) use ($request) {
                $query->where('user_id', $request->user()->id);
            })
            ->latest()
            ->get();

        return response()->json([
            'tickets' => $tickets,
        ]);
    }

    public function show(Request $request, Ticket $ticket)
    {
        $ticket->load([
            'orderItem.ticketType.event',
            'orderItem.order',
        ]);

        if ($ticket->orderItem->order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke tiket ini.',
            ], 403);
        }

        return response()->json([
            'ticket' => $ticket,
        ]);
    }
}