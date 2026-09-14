<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Http\Request;

class TicketTypeController extends Controller
{
    public function index(Request $request, Event $event)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        return response()->json([
            'ticket_types' => $event->ticketTypes()->latest()->get(),
        ]);
    }

    public function store(Request $request, Event $event)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'quota' => ['required', 'integer', 'min:1'],
            'sale_start' => ['nullable', 'date'],
            'sale_end' => ['nullable', 'date', 'after:sale_start'],
        ]);

        $ticketType = $event->ticketTypes()->create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'quota' => $validated['quota'],
            'sold' => 0,
            'sale_start' => $validated['sale_start'] ?? null,
            'sale_end' => $validated['sale_end'] ?? null,
        ]);

        return response()->json([
            'message' => 'Jenis tiket berhasil dibuat.',
            'ticket_type' => $ticketType,
        ], 201);
    }

    public function show(
        Request $request,
        Event $event,
        TicketType $ticketType
    ) {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json([
                'message' => 'Jenis tiket tidak ditemukan di event ini.',
            ], 404);
        }

        return response()->json([
            'ticket_type' => $ticketType,
        ]);
    }

    public function update(
        Request $request,
        Event $event,
        TicketType $ticketType
    ) {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json([
                'message' => 'Jenis tiket tidak ditemukan di event ini.',
            ], 404);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'quota' => ['sometimes', 'integer', 'min:1'],
            'sale_start' => ['nullable', 'date'],
            'sale_end' => ['nullable', 'date', 'after:sale_start'],
        ]);

        $ticketType->update($validated);

        return response()->json([
            'message' => 'Jenis tiket berhasil diperbarui.',
            'ticket_type' => $ticketType->fresh(),
        ]);
    }

    public function destroy(
        Request $request,
        Event $event,
        TicketType $ticketType
    ) {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json([
                'message' => 'Jenis tiket tidak ditemukan di event ini.',
            ], 404);
        }

        $ticketType->delete();

        return response()->json([
            'message' => 'Jenis tiket berhasil dihapus.',
        ]);
    }
}