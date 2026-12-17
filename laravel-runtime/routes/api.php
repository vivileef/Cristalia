<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TrabajoController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', [AuthController::class, 'currentUser']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/solicitudes', [TrabajoController::class, 'solicitudes']);
    Route::get('/trabajos', [TrabajoController::class, 'index']);
    Route::put('/trabajos', [TrabajoController::class, 'sync']);
});
