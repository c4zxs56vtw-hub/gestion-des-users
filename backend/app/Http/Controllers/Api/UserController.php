<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UserController
{
    // GET /api/users - Récupérer tous les utilisateurs
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => User::all()
        ], 200);
    }
// POST /api/users - Créer un utilisateur
public function store(Request $request)
{
    // Validation
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users',
        'password' => 'required|string|min:8',
        'role' => 'nullable|in:admin,user',
    ]);

    // Hash le mot de passe
    $validated['password'] = Hash::make($validated['password']);

    // Crée l'utilisateur
    $user = User::create($validated);

    return response()->json([
        'success' => true,
        'message' => 'Utilisateur créé avec succès',
        'data' => $user
    ], 201);
}

// GET /api/users/{id} - Récupérer un utilisateur
public function show(User $user)
{
    return response()->json([
        'success' => true,
        'data' => $user
    ], 200);
}

// PUT /api/users/{id} - Modifier un utilisateur
public function update(Request $request, User $user)
{
    $validated = $request->validate([
        'name' => 'nullable|string|max:255',
        'email' => 'nullable|email|unique:users,email,' . $user->id,
        'password' => 'nullable|string|min:8',
        'role' => 'nullable|in:admin,user',
    ]);

    if (isset($validated['password'])) {
        $validated['password'] = Hash::make($validated['password']);
    }

    $user->update($validated);

    return response()->json([
        'success' => true,
        'message' => 'Utilisateur modifié',
        'data' => $user
    ], 200);
}

// DELETE /api/users/{id} - Supprimer un utilisateur
public function destroy(User $user)
{
    $user->delete();

    return response()->json([
        'success' => true,
        'message' => 'Utilisateur supprimé'
    ], 200);
}
}