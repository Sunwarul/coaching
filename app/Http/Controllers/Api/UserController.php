<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $q = User::with('roles');

        if ($request->filled('search')) {
            $term = $request->search;
            $q->where(function ($sq) use ($term) {
                $sq->where('name', 'like', "%{$term}%")
                  ->orWhere('email', 'like', "%{$term}%");
            });
        }

        if ($request->filled('role')) {
            $q->whereHas('roles', fn ($rq) => $rq->where('name', $request->role));
        }

        $users = $q->orderBy('name')->paginate($request->get('per_page', 20));

        return response()->json($users);
    }

    public function show(User $user)
    {
        return response()->json($user->load('roles', 'permissions'));
    }

    public function updateRoles(Request $request, User $user)
    {
        $validated = $request->validate([
            'role_ids' => 'required|array',
            'role_ids.*' => 'exists:roles,id',
        ]);

        $user->roles()->sync($validated['role_ids']);

        return response()->json(['user' => $user->fresh()->load('roles'), 'message' => 'Roles updated.']);
    }
}