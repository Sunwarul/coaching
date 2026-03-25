<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Batch;
use Illuminate\Http\Request;

class BatchController extends Controller
{
    public function index(Request $request)
    {
        $query = Batch::with('course');
        
        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }
        
        if (!$request->has('include_inactive')) {
            $query->where('is_active', true);
        }
        
        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'name' => 'required|string|max:255',
            'batch_code' => 'required|string|unique:batches,batch_code',
            'shift' => 'nullable|in:Morning,Evening,Afternoon,Night',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'seat_limit' => 'nullable|integer|min:1',
        ]);

        $batch = Batch::create($validated);

        return response()->json(['batch' => $batch->load('course'), 'message' => 'Batch created successfully'], 201);
    }

    public function show(Batch $batch)
    {
        return response()->json($batch->load('course', 'subjects', 'schedules.teacher', 'enrollments.student'));
    }

    public function update(Request $request, Batch $batch)
    {
        $validated = $request->validate([
            'course_id' => 'sometimes|exists:courses,id',
            'name' => 'sometimes|string|max:255',
            'batch_code' => 'sometimes|string|unique:batches,batch_code,' . $batch->id,
            'shift' => 'nullable|in:Morning,Evening,Afternoon,Night',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'seat_limit' => 'nullable|integer|min:1',
            'is_active' => 'sometimes|boolean',
        ]);

        $batch->update($validated);

        return response()->json(['batch' => $batch->fresh()->load('course'), 'message' => 'Batch updated successfully']);
    }

    public function destroy(Batch $batch)
    {
        $batch->delete();

        return response()->json(['message' => 'Batch deleted successfully']);
    }

    public function students(Batch $batch)
    {
        return response()->json($batch->enrollments()->with('student')->get());
    }

    public function schedule(Batch $batch)
    {
        return response()->json($batch->schedules()->with('subject', 'teacher')->get());
    }
}