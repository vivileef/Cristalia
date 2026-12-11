<?php

use Illuminate\Support\Facades\Route;

Route::get('/solicitudes', static function () {
    return response()->json([
        ['id' => 1, 'asunto' => 'Cotización de ventana para sala', 'estado' => 'Pendiente'],
        ['id' => 2, 'asunto' => 'Instalación de puerta de vidrio', 'estado' => 'En proceso'],
        ['id' => 3, 'asunto' => 'Reparación de mampara', 'estado' => 'Pendiente'],
        ['id' => 4, 'asunto' => 'Medición para vitrina comercial', 'estado' => 'Completada'],
        ['id' => 5, 'asunto' => 'Cambio de vidrio templado', 'estado' => 'En proceso'],
    ]);
});
