<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function index(Request $request)
    {
        $query = Course::with('batches', 'subjects');
        
        if ($request->has('level')) {
            $query->where('level', $request->level);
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
            'code' => 'required|string|unique:courses,code',
            'description' => 'nullable|string',
            'level' => 'nullable|in:SSC,HSC,University,Job,Language,Other',
            'fee' => 'nullable|numeric|min:0',
            'duration_months' => 'nullable|integer',
        ]);

        $course = Course::create($validated);

        return response()->json(['course' => $course, 'message' => 'Course created successfully'], 201);
    }

    public function show(Course $course)
    {
        return response()->json($course->load('batches', 'subjects', 'feeStructures'));
    }

    public function update(Request $request, Course $course)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'code' => 'sometimes|string|unique:courses,code,' . $course->id,
            'description' => 'nullable|string',
            'level' => 'nullable|in:SSC,HSC,University,Job,Language,Other',
            'fee' => 'nullable|numeric|min:0',
            'duration_months' => 'nullable|integer',
            'is_active' => 'sometimes|boolean',
        ]);

        $course->update($validated);

        return response()->json(['course' => $course->fresh(), 'message' => 'Course updated successfully']);
    }

    public function destroy(Course $course)
    {
        $course->delete();

        return response()->json(['message' => 'Course deleted successfully']);
    }

    public function batches(Course $course)
    {
        return response()->json($course->batches()->where('is_active', true)->get());
    }

    public function subjects(Course $course)
    {
        return response()->json($course->subjects()->where('is_active', true)->get());
    }
}