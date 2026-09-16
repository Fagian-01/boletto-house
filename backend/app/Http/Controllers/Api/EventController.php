<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $events = Event::with('organizer')
            ->where('organizer_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'events' => $events,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'location' => ['required', 'string', 'max:255'],
            'event_date' => ['required', 'date'],
            'poster' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'in:draft,published'],
        ]);

        $event = Event::create([
            'organizer_id' => $request->user()->id,
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']) . '-' . uniqid(),
            'description' => $validated['description'] ?? null,
            'location' => $validated['location'],
            'event_date' => $validated['event_date'],
            'poster' => $validated['poster'] ?? null,
            'status' => $validated['status'] ?? 'draft',
        ]);

        return response()->json([
            'message' => 'Event berhasil dibuat.',
            'event' => $event,
        ], 201);
    }

    public function show(Request $request, Event $event)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        return response()->json([
            'event' => $event->load('ticketTypes'),
        ]);
    }

    public function update(Request $request, Event $event)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'location' => ['sometimes', 'string', 'max:255'],
            'event_date' => ['sometimes', 'date'],
            'poster' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'in:draft,published,cancelled,finished'],
        ]);

        if (isset($validated['title'])) {
            $validated['slug'] = Str::slug($validated['title']) . '-' . uniqid();
        }

        $event->update($validated);

        return response()->json([
            'message' => 'Event berhasil diperbarui.',
            'event' => $event->fresh(),
        ]);
    }

    public function destroy(Request $request, Event $event)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki akses ke event ini.',
            ], 403);
        }

        $event->delete();

        return response()->json([
            'message' => 'Event berhasil dihapus.',
        ]);
    }

    public function publicIndex()
    {
        $events = Event::with(['ticketTypes', 'organizer'])
            ->where('status', 'published')
            ->where('event_date', '>=', now())
            ->orderBy('event_date')
            ->get();

        return response()->json([
            'events' => $events,
        ]);
    }
}