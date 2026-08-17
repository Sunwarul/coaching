<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudyMaterial;
use Illuminate\Http\Request;

class StudyMaterialController extends Controller
{
    public function index(Request $request)
    {
        $query = StudyMaterial::with('course', 'subject');

        if ($request->course_id) {
            $query->where('course_id', $request->course_id);
        }

        if ($request->subject_id) {
            $query->where('subject_id', $request->subject_id);
        }

        $materials = $query->orderBy('created_at', 'desc')->get();

        return response()->json($materials);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'uploaded_by' => 'nullable|exists:teachers,id',
            'title' => 'required|string|max:255',
            'file_path' => 'nullable|string|max:500',
            'file_type' => 'nullable|string|max:50',
            'file_size' => 'nullable|integer',
            'material_type' => 'nullable|in:lecture_sheet,pdf,video,link,assignment,other',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $material = StudyMaterial::create($validated);

        return response()->json(['material' => $material->load('course', 'subject'), 'message' => 'Study material created successfully'], 201);
    }

    public function show(StudyMaterial $studyMaterial)
    {
        return response()->json($studyMaterial->load('course', 'subject', 'uploadedBy'));
    }

    public function update(Request $request, StudyMaterial $studyMaterial)
    {
        $validated = $request->validate([
            'course_id' => 'sometimes|exists:courses,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'uploaded_by' => 'nullable|exists:teachers,id',
            'title' => 'sometimes|string|max:255',
            'file_path' => 'nullable|string|max:500',
            'file_type' => 'nullable|string|max:50',
            'file_size' => 'nullable|integer',
            'material_type' => 'nullable|in:lecture_sheet,pdf,video,link,assignment,other',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $studyMaterial->update($validated);

        return response()->json(['material' => $studyMaterial->fresh()->load('course', 'subject'), 'message' => 'Study material updated successfully']);
    }

    public function destroy(StudyMaterial $studyMaterial)
    {
        $studyMaterial->delete();

        return response()->json(['message' => 'Study material deleted successfully']);
    }
}