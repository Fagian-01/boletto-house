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
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/public/events', [EventController::class, 'publicIndex']);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('role:organizer')->group(function () {
        Route::get('/organizer/dashboard', [OrganizerDashboardController::class, 'dashboard']);
        Route::get('/organizer/orders', [OrganizerDashboardController::class, 'orders']);
        Route::apiResource('events', EventController::class);

        Route::apiResource('events.ticket-types',TicketTypeController::class);

        Route::get('/organizer/gate-staff-requests', [GateStaffRequestController::class, 'organizerRequests']);
        Route::post('/organizer/gate-staff-requests/{id}/review', [GateStaffRequestController::class, 'reviewRequest']);
    });

    Route::apiResource('orders', OrderController::class)
    ->only(['index', 'store', 'show']);

    Route::post('/orders/{order}/pay', [OrderController::class, 'pay']);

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
        Route::get('/admin/role-requests', [AdminController::class, 'roleRequests']);
        Route::post('/admin/role-requests/{id}', [AdminController::class, 'updateRoleRequest']);
    });
});