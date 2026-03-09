<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\ProductoController;
use App\Http\Controllers\Api\RequisicionController;
use App\Models\Departamento;
use App\Http\Controllers\Api\RolesController;
use App\Models\Estado;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/roles', [RolesController::class, 'index']);
    Route::get('/departamentos', function () {
        return Departamento::orderBy('id_departamento', 'asc')->get();
    });
    Route::get('/estados', function () {
        return Estado::orderBy('id_estado', 'asc')->get();
    });
    Route::post('/usuarios/{usuario}/rehash', [UsuarioController::class, 'rehashPassword']);

    Route::apiResource('usuarios', UsuarioController::class);
    
    // Productos
    Route::apiResource('productos', ProductoController::class);

    // Requisiciones (solicitudes de compra)
    Route::apiResource('requisiciones', RequisicionController::class)
        ->parameters(['requisiciones' => 'requisicion']);
});