<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\TicketTypeController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CheckInController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\OrganizerDashboardController;
use App\Http\Controllers\Api\RoleRequestController;
use App\Http\Controllers\Api\GateStaffRequestController;
use App\Http\Controllers\Api\SeatController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\GoogleAuthController;
use App\Http\Controllers\Api\GeminiController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Google OAuth (Socialite)
Route::get('/auth/google/redirect-url', [GoogleAuthController::class, 'redirectUrl']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback']);

// Midtrans webhook (signature verified inside controller)
Route::post('/payments/midtrans/notification', [PaymentController::class, 'webhook']);

Route::get('/public/events', [EventController::class, 'publicIndex']);
Route::get('/public/events/{event}/seats', [SeatController::class, 'publicSeats']);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('role:organizer')->group(function () {
        Route::get('/organizer/dashboard', [OrganizerDashboardController::class, 'dashboard']);
        Route::get('/organizer/orders', [OrganizerDashboardController::class, 'orders']);
        Route::apiResource('events', EventController::class);

        Route::apiResource('events.ticket-types',TicketTypeController::class);

        // Seat map management
        Route::get('/events/{event}/ticket-types/{ticketType}/seats', [SeatController::class, 'index']);
        Route::post('/events/{event}/ticket-types/{ticketType}/seats/generate', [SeatController::class, 'generate']);
        Route::delete('/events/{event}/ticket-types/{ticketType}/seats', [SeatController::class, 'destroy']);

        // Gemini description generator
        Route::post('/events/generate-description', [GeminiController::class, 'generateDescription']);

        Route::get('/organizer/gate-staff-requests', [GateStaffRequestController::class, 'organizerRequests']);
        Route::post('/organizer/gate-staff-requests/{id}/review', [GateStaffRequestController::class, 'reviewRequest']);
    });

    Route::apiResource('orders', OrderController::class)
    ->only(['index', 'store', 'show']);

    Route::post('/orders/{order}/pay', [OrderController::class, 'pay']);
    Route::post('/orders/{order}/payments/snap', [PaymentController::class, 'createSnapTransaction']);

    Route::apiResource('tickets', TicketController::class)
    ->only(['index', 'show']);

    Route::post('/role-requests', [RoleRequestController::class, 'store']);
    Route::get('/role-requests/my', [RoleRequestController::class, 'myRequests']);

    Route::post('/gate-staff/requests', [GateStaffRequestController::class, 'store']);
    Route::get('/gate-staff/requests', [GateStaffRequestController::class, 'myRequests']);

    Route::middleware('role:gate_staff')->group(function () {
        Route::post('/check-in', [CheckInController::class, 'checkIn']);
        Route::get('/gate-staff/history', [CheckInController::class, 'history']);
    });

    Route::middleware('role:platform_admin')->group(function () {
        Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);

        // Users & roles
        Route::get('/admin/users', [AdminController::class, 'users']);
        Route::patch('/admin/users/{user}', [AdminController::class, 'updateUser']);
        Route::delete('/admin/users/{user}', [AdminController::class, 'destroyUser']);

        // Role requests
        Route::get('/admin/role-requests', [AdminController::class, 'roleRequests']);
        Route::post('/admin/role-requests/{id}', [AdminController::class, 'updateRoleRequest']);

        // Events monitor
        Route::get('/admin/events', [AdminController::class, 'events']);
        Route::patch('/admin/events/{event}/status', [AdminController::class, 'updateEventStatus']);

        // Orders & payments
        Route::get('/admin/orders', [AdminController::class, 'orders']);
        Route::post('/admin/orders/{order}/cancel', [AdminController::class, 'cancelOrder']);
    });
});
