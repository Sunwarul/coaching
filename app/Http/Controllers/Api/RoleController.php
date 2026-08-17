<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    public function index()
    {
        $roles = Role::with('permissions')->get();
        return response()->json($roles);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name',
            'slug' => 'required|string|max:100|unique:roles,slug',
            'description' => 'nullable|string|max:500',
            'permission_ids' => 'nullable|array',
            'permission_ids.*' => 'exists:permissions,id',
        ]);

        $role = Role::create([
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'description' => $validated['description'] ?? null,
        ]);

        if (!empty($validated['permission_ids'])) {
            $role->permissions()->attach($validated['permission_ids']);
        }

        return response()->json(['role' => $role->load('permissions'), 'message' => 'Role created.'], 201);
    }

    public function show(Role $role)
    {
        return response()->json($role->load('permissions', 'users'));
    }

    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255|unique:roles,name,' . $role->id,
            'slug' => 'sometimes|string|max:100|unique:roles,slug,' . $role->id,
            'description' => 'nullable|string|max:500',
            'permission_ids' => 'nullable|array',
            'permission_ids.*' => 'exists:permissions,id',
        ]);

        $role->update([
            'name' => $validated['name'] ?? $role->name,
            'slug' => $validated['slug'] ?? $role->slug,
            'description' => $validated['description'] ?? $role->description,
        ]);

        if (array_key_exists('permission_ids', $validated)) {
            $role->permissions()->sync($validated['permission_ids'] ?? []);
        }

        return response()->json(['role' => $role->fresh()->load('permissions'), 'message' => 'Role updated.']);
    }

    public function destroy(Role $role)
    {
        if ($role->is_default) {
            return response()->json(['message' => 'Cannot delete default role.'], 422);
        }
        if ($role->users()->count() > 0) {
            return response()->json(['message' => 'Role has assigned users. Remove them first.'], 422);
        }
        $role->permissions()->detach();
        $role->delete();
        return response()->json(['message' => 'Role deleted.']);
    }
}