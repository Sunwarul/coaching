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
        $data = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'credit_hours' => 'nullable|integer|min:0',
        ]);
        $data['subject_code'] = $data['code'];
        unset($data['code']);
        if (isset($data['credit_hours'])) {
            $data['credit_hour'] = $data['credit_hours'];
            unset($data['credit_hours']);
        }

        $subject = Subject::create($data);

        return response()->json(['subject' => $subject->load('course'), 'message' => 'Subject created successfully'], 201);
    }

    public function show(Subject $subject)
    {
        return response()->json($subject->load('course', 'schedules', 'studyMaterials'));
    }

    public function update(Request $request, Subject $subject)
    {
        $data = $request->validate([
            'course_id' => 'sometimes|exists:courses,id',
            'name' => 'sometimes|string|max:255',
            'code' => 'nullable|string|max:50',
            'credit_hours' => 'nullable|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);
        if (isset($data['code'])) {
            $data['subject_code'] = $data['code'];
            unset($data['code']);
        }
        if (isset($data['credit_hours'])) {
            $data['credit_hour'] = $data['credit_hours'];
            unset($data['credit_hours']);
        }

        $subject->update($data);

        return response()->json(['subject' => $subject->fresh()->load('course'), 'message' => 'Subject updated successfully']);
    }

    public function destroy(Subject $subject)
    {
        $subject->delete();

        return response()->json(['message' => 'Subject deleted successfully']);
    }
}