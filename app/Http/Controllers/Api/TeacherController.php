<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use Illuminate\Http\Request;

class TeacherController extends Controller
{
    public function index(Request $request)
    {
        $query = Teacher::query();
        
        if ($request->has('role')) {
            $query->where('role', $request->role);
        }
        
        if (!$request->has('include_inactive')) {
            $query->where('is_active', true);
        }
        
        return response()->json($query->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:teachers,email',
            'phone' => 'required|string|unique:teachers,phone',
            'date_of_birth' => 'nullable|date',
            'blood_group' => 'nullable|string|max:5',
            'gender' => 'nullable|string|max:20',
            'religion' => 'nullable|string|max:50',
            'institution' => 'nullable|string|max:255',
            'qualification' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'role' => 'nullable|in:Teacher,Staff,Admin',
            'salary' => 'nullable|numeric|min:0',
            'joining_date' => 'nullable|date',
        ]);

        $teacher = Teacher::create($validated);

        return response()->json(['teacher' => $teacher, 'message' => 'Teacher created successfully'], 201);
    }

    public function show(Teacher $teacher)
    {
        return response()->json($teacher->load('user', 'schedules.batch', 'schedules.subject'));
    }

    public function update(Request $request, Teacher $teacher)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:teachers,email,' . $teacher->id,
            'phone' => 'sometimes|string|unique:teachers,phone,' . $teacher->id,
            'date_of_birth' => 'nullable|date',
            'blood_group' => 'nullable|string|max:5',
            'gender' => 'nullable|string|max:20',
            'religion' => 'nullable|string|max:50',
            'institution' => 'nullable|string|max:255',
            'qualification' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'role' => 'nullable|in:Teacher,Staff,Admin',
            'salary' => 'nullable|numeric|min:0',
            'joining_date' => 'nullable|date',
            'is_active' => 'sometimes|boolean',
        ]);

        $teacher->update($validated);

        return response()->json(['teacher' => $teacher->fresh(), 'message' => 'Teacher updated successfully']);
    }

    public function destroy(Teacher $teacher)
    {
        $teacher->delete();

        return response()->json(['message' => 'Teacher deleted successfully']);
    }
}