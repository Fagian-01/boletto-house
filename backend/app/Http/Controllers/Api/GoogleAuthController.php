<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    /**
     * Return the Google OAuth redirect URL for the frontend to open.
     */
    public function redirectUrl()
    {
        if (config('services.google.client_id') === '' || config('services.google.client_secret') === '') {
            return response()->json([
                'message' => 'Google Auth belum dikonfigurasi. Isi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env backend.',
            ], 503);
        }

        $url = Socialite::driver('google')
            ->stateless()
            ->redirectUrl(config('services.google.redirect'))
            ->redirect()
            ->getTargetUrl();

        return response()->json(['url' => $url]);
    }

    /**
     * Handle the Google callback, then redirect back to the frontend with a token.
     */
    public function callback(Request $request)
    {
        $frontend = rtrim((string) config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:3000')), '/');

        try {
            $googleUser = Socialite::driver('google')
                ->stateless()
                ->redirectUrl(config('services.google.redirect'))
                ->user();
        } catch (\Throwable $e) {
            return redirect($frontend . '/login?google_error=' . urlencode('Gagal masuk dengan Google. Silakan coba lagi.'));
        }

        $user = User::where('google_id', $googleUser->getId())->first();

        if (!$user) {
            $user = User::where('email', $googleUser->getEmail())->first();

            if ($user) {
                // Link existing account with Google
                $user->update([
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                ]);
            } else {
                $user = User::create([
                    'name' => $googleUser->getName() ?: Str::before($googleUser->getEmail(), '@'),
                    'email' => $googleUser->getEmail(),
                    'password' => Hash::make(Str::random(40)),
                    'role' => 'customer',
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                ]);
            }
        }

        $token = $user->createToken('boletto-google')->plainTextToken;

        return redirect($frontend . '/auth/callback?token=' . urlencode($token) . '&role=' . urlencode($user->role));
    }
}
