<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\TicketTypeController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CheckInController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/public/events', [EventController::class, 'publicIndex']);

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::middleware('role:organizer')->group(function () {
        Route::apiResource('events', EventController::class);

        Route::apiResource('events.ticket-types',TicketTypeController::class);
    });

    Route::apiResource('orders', OrderController::class)
    ->only(['index', 'store', 'show']);

    Route::post('/orders/{order}/pay', [OrderController::class, 'pay']);

    Route::apiResource('tickets', TicketController::class)
    ->only(['index', 'show']);

    Route::middleware('role:gate_staff')->group(function () {
    Route::post('/check-in', [CheckInController::class, 'checkIn']);
    });
});