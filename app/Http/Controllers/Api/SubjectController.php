<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        $query = Subject::with('course');
        
        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }
        
        if (!$request->has('include_inactive')) {
            $query->where('is_active', true);
        }
        
        return response()->json($query->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'name' => 'required|string|max:255',
            'subject_code' => 'nullable|string',
            'full_mark' => 'nullable|integer|min:1',
            'pass_mark' => 'nullable|integer|min:1',
            'credit_hour' => 'nullable|integer|min:0',
        ]);

        $subject = Subject::create($validated);

        return response()->json(['subject' => $subject->load('course'), 'message' => 'Subject created successfully'], 201);
    }

    public function show(Subject $subject)
    {
        return response()->json($subject->load('course', 'schedules', 'studyMaterials'));
    }

    public function update(Request $request, Subject $subject)
    {
        $validated = $request->validate([
            'course_id' => 'sometimes|exists:courses,id',
            'name' => 'sometimes|string|max:255',
            'subject_code' => 'nullable|string',
            'full_mark' => 'nullable|integer|min:1',
            'pass_mark' => 'nullable|integer|min:1',
            'credit_hour' => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $subject->update($validated);

        return response()->json(['subject' => $subject->fresh()->load('course'), 'message' => 'Subject updated successfully']);
    }

    public function destroy(Subject $subject)
    {
        $subject->delete();

        return response()->json(['message' => 'Subject deleted successfully']);
    }
}