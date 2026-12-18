<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GeminiService
{
    protected string $apiKey;
    protected string $model;

    public function __construct()
    {
        $this->apiKey = (string) config('services.gemini.api_key');
        $this->model = (string) config('services.gemini.model', 'gemini-2.0-flash');
    }

    public function isConfigured(): bool
    {
        return $this->apiKey !== '';
    }

    /**
     * Generate an event description based on the given event context.
     */
    public function generateEventDescription(string $title, string $location, ?string $eventDate = null): string
    {
        $prompt = "Tuliskan deskripsi event berbahasa Indonesia yang menarik untuk platform tiket online.\n"
            . "Judul event: {$title}\n"
            . "Lokasi: {$location}\n"
            . ($eventDate ? "Tanggal: {$eventDate}\n" : '')
            . "Tulis 2-3 paragraf singkat (maksimal 120 kata), informatif dan menggugah minat. "
            . "Jangan gunakan markdown, jangan gunakan bullet, cukup paragraf teks biasa.";

        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:generateContent?key={$this->apiKey}";

        $response = Http::acceptJson()->asJson()->post($url, [
            'contents' => [
                ['parts' => [['text' => $prompt]]],
            ],
            'generationConfig' => [
                'temperature' => 0.8,
                'maxOutputTokens' => 500,
            ],
        ]);

        if ($response->failed()) {
            $body = $response->json();
            $message = $body['error']['message'] ?? 'Gagal memgenerate deskripsi event.';
            throw new \RuntimeException($message);
        }

        $text = $response->json('candidates.0.content.parts.0.text');
        if (!$text) {
            throw new \RuntimeException('Gemini tidak mengembalikan deskripsi.');
        }

        return trim(Str::replaceMatches('/\n{3,}/', "\n\n", $text));
    }
}
