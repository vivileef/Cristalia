<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\PagoController;
use App\Http\Controllers\Api\TrabajoController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/user', [AuthController::class, 'currentUser']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/solicitudes', [TrabajoController::class, 'solicitudes']);
    Route::get('/pagos', [PagoController::class, 'index']);
    Route::get('/materiales', [MaterialController::class, 'index']);
    Route::get('/trabajos', [TrabajoController::class, 'index']);
    Route::post('/materiales', [MaterialController::class, 'store']);
    Route::put('/materiales/{material}', [MaterialController::class, 'update']);
    Route::delete('/materiales/{material}', [MaterialController::class, 'destroy']);
    Route::post('/trabajos/{trabajo}/pagos', [PagoController::class, 'store']);
    Route::put('/trabajos', [TrabajoController::class, 'sync']);
});
