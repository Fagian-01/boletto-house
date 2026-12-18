<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\GeminiService;
use Illuminate\Http\Request;

class GeminiController extends Controller
{
    public function generateDescription(Request $request, GeminiService $gemini)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'location' => ['required', 'string', 'min:2', 'max:255'],
            'event_date' => ['nullable', 'string'],
        ]);

        if (!$gemini->isConfigured()) {
            return response()->json([
                'message' => 'Gemini API belum dikonfigurasi. Isi GEMINI_API_KEY di .env backend.',
            ], 503);
        }

        try {
            $description = $gemini->generateEventDescription(
                $validated['title'],
                $validated['location'],
                $validated['event_date'] ?? null
            );
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        }

        return response()->json([
            'message' => 'Deskripsi event berhasil dibuat.',
            'description' => $description,
        ]);
    }
}
