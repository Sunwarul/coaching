<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    public function index()
    {
        $permissions = Permission::orderBy('group')->orderBy('name')->get();
        $grouped = $permissions->groupBy('group');
        return response()->json([
            'permissions' => $permissions,
            'grouped' => $grouped,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:100|unique:permissions,slug',
            'description' => 'nullable|string|max:500',
            'group' => 'nullable|string|max:100',
        ]);

        $permission = Permission::create($validated);

        return response()->json(['permission' => $permission, 'message' => 'Permission created.'], 201);
    }

    public function show(Permission $permission)
    {
        return response()->json($permission->load('roles'));
    }

    public function update(Request $request, Permission $permission)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|max:100|unique:permissions,slug,' . $permission->id,
            'description' => 'nullable|string|max:500',
            'group' => 'nullable|string|max:100',
        ]);

        $permission->update($validated);

        return response()->json(['permission' => $permission, 'message' => 'Permission updated.']);
    }

    public function destroy(Permission $permission)
    {
        $permission->roles()->detach();
        $permission->delete();
        return response()->json(['message' => 'Permission deleted.']);
    }
}