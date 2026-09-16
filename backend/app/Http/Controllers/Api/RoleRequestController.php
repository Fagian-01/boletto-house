<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RoleRequest;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleRequestController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'customer') {
            return response()->json([
                'message' => 'Hanya akun customer yang dapat mengajukan permohonan role.',
            ], 403);
        }

        $validated = $request->validate([
            'requested_role' => ['required', Rule::in(['organizer', 'gate_staff'])],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        // Check if user already has a pending request for this role
        $existingPending = RoleRequest::where('user_id', $user->id)
            ->where('requested_role', $validated['requested_role'])
            ->where('status', 'pending')
            ->first();

        if ($existingPending) {
            return response()->json([
                'message' => 'Anda sudah memiliki permohonan pending untuk role ini.',
            ], 422);
        }

        $roleRequest = RoleRequest::create([
            'user_id' => $user->id,
            'requested_role' => $validated['requested_role'],
            'reason' => $validated['reason'],
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Permohonan akses berhasil dikirim dan sedang menunggu tinjauan admin.',
            'role_request' => $roleRequest,
        ], 201);
    }

    public function myRequests(Request $request)
    {
        $user = $request->user();

        $requests = RoleRequest::where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json([
            'role_requests' => $requests,
        ]);
    }
}
