<?php

use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AuthController;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Routes publiques
Route::post('/login', [AuthController::class, 'login']);


// Routes protégées (besoin du token)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    // CRUD users (auth requis) - sauf suppression (réservée admin)
    Route::apiResource('users', UserController::class)->except(['destroy']);

    // Seul un admin peut supprimer
    Route::middleware('is_admin')->delete('/users/{user}', [UserController::class, 'destroy']);
});



// Retirer les routes protégées pour le moment (on en parlera plus tard)
