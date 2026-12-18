<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Seat;
use App\Models\SeatReservation;
use App\Models\Ticket;
use App\Models\TicketType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SeatController extends Controller
{
    /**
     * Public seat availability for an event's ticket types.
     */
    public function publicSeats(Event $event)
    {
        if ($event->status !== 'published') {
            return response()->json(['message' => 'Event tidak ditemukan.'], 404);
        }

        $ticketTypes = $event->ticketTypes()->with('seats')->get();

        return response()->json([
            'ticket_types' => $ticketTypes->map(function ($ticketType) {
                return [
                    'id' => $ticketType->id,
                    'name' => $ticketType->name,
                    'has_seat_map' => $ticketType->seats->isNotEmpty(),
                    'seats' => $this->formatSeats($ticketType),
                ];
            }),
        ]);
    }

    /**
     * List seats for a ticket type (organizer view, with status per seat).
     */
    public function index(Request $request, Event $event, TicketType $ticketType)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu tidak memiliki akses ke event ini.'], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json(['message' => 'Jenis tiket tidak ditemukan di event ini.'], 404);
        }

        $seats = $this->formatSeats($ticketType);

        return response()->json([
            'seats' => $seats,
        ]);
    }

    /**
     * Generate a seat grid for a ticket type.
     * Body: { rows: 'A'..'Z' count or array, seats_per_row: int }
     */
    public function generate(Request $request, Event $event, TicketType $ticketType)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu tidak memiliki akses ke event ini.'], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json(['message' => 'Jenis tiket tidak ditemukan di event ini.'], 404);
        }

        $validated = $request->validate([
            'rows' => ['required', 'integer', 'min:1', 'max:26'],
            'seats_per_row' => ['required', 'integer', 'min:1', 'max:40'],
        ]);

        if ($ticketType->seats()->exists()) {
            return response()->json([
                'message' => 'Denah kursi untuk jenis tiket ini sudah dibuat. Hapus denah terlebih dahulu untuk membuat ulang.',
            ], 422);
        }

        if ($ticketType->quota < ($validated['rows'] * $validated['seats_per_row'])) {
            return response()->json([
                'message' => 'Jumlah kursi melebihi kuota tiket (' . $ticketType->quota . ').',
            ], 422);
        }

        DB::transaction(function () use ($ticketType, $validated) {
            $rows = $validated['rows'];
            $perRow = $validated['seats_per_row'];

            for ($r = 0; $r < $rows; $r++) {
                $label = chr(65 + $r);
                $payload = [];
                for ($n = 1; $n <= $perRow; $n++) {
                    $payload[] = [
                        'ticket_type_id' => $ticketType->id,
                        'row_label' => $label,
                        'seat_number' => $n,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                Seat::insert($payload);
            }
        });

        return response()->json([
            'message' => 'Denah kursi berhasil dibuat.',
            'seats' => $this->formatSeats($ticketType->fresh()),
        ], 201);
    }

    /**
     * Delete the whole seat map for a ticket type (only if no seat is taken).
     */
    public function destroy(Request $request, Event $event, TicketType $ticketType)
    {
        if ($event->organizer_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu tidak memiliki akses ke event ini.'], 403);
        }

        if ($ticketType->event_id !== $event->id) {
            return response()->json(['message' => 'Jenis tiket tidak ditemukan di event ini.'], 404);
        }

        $taken = Ticket::whereIn('seat_id', $ticketType->seats()->pluck('id'))->exists();
        if ($taken) {
            return response()->json([
                'message' => 'Denah kursi tidak dapat dihapus karena sudah ada tiket terjual.',
            ], 422);
        }

        DB::transaction(function () use ($ticketType) {
            SeatReservation::whereIn('seat_id', $ticketType->seats()->pluck('id'))->delete();
            $ticketType->seats()->delete();
        });

        return response()->json(['message' => 'Denah kursi berhasil dihapus.']);
    }

    private function formatSeats(TicketType $ticketType): array
    {
        $seats = $ticketType->seats()
            ->orderBy('row_label')
            ->orderBy('seat_number')
            ->get();

        $reserved = SeatReservation::whereIn('seat_id', $seats->pluck('id'))
            ->where('expires_at', '>', now())
            ->pluck('seat_id')
            ->all();

        $sold = Ticket::whereIn('seat_id', $seats->pluck('id'))
            ->pluck('seat_id')
            ->all();

        return $seats->map(function (Seat $seat) use ($reserved, $sold) {
            $status = 'available';
            if (in_array($seat->id, $sold)) {
                $status = 'sold';
            } elseif (in_array($seat->id, $reserved)) {
                $status = 'reserved';
            }

            return [
                'id' => $seat->id,
                'row_label' => $seat->row_label,
                'seat_number' => $seat->seat_number,
                'label' => $seat->label(),
                'status' => $status,
            ];
        })->all();
    }
}
