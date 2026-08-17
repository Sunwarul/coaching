<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Batch;
use Illuminate\Http\Request;

class BatchController extends Controller
{
    public function index(Request $request)
    {
        $query = Batch::with('course', 'teacher');

        if ($request->has('course_id')) {
            $query->where('course_id', $request->course_id);
        }

        $batches = $query
            ->where('is_active', true)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($batches);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'name' => 'required|string|max:255',
            'batch_code' => 'nullable|string|unique:batches,batch_code',
            'shift' => 'nullable|in:Morning,Evening,Afternoon,Night',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'seat_limit' => 'nullable|integer|min:1',
            'teacher_id' => 'nullable|exists:teachers,id',
        ]);

        if (empty($validated['batch_code'])) {
            $validated['batch_code'] = 'BC-' . strtoupper(uniqid());
        }

        $batch = Batch::create($validated);

        return response()->json(['batch' => $batch->load('course', 'teacher'), 'message' => 'Batch created successfully'], 201);
    }

    public function show(Batch $batch)
    {
        return response()->json($batch->load('course', 'teacher', 'subjects', 'schedules', 'enrollments.student'));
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
            'teacher_id' => 'nullable|exists:teachers,id',
            'is_active' => 'sometimes|boolean',
        ]);

        $batch->update($validated);

        return response()->json(['batch' => $batch->fresh()->load('course', 'teacher'), 'message' => 'Batch updated successfully']);
    }

    public function destroy(Batch $batch)
    {
        $batch->delete();

        return response()->json(['message' => 'Batch deleted successfully']);
    }

    public function students(Batch $batch)
    {
        $students = $batch->enrollments()
            ->with('student:id,name,phone,email')
            ->get()
            ->map(fn($e) => $e->student);

        return response()->json($students);
    }

    public function schedule(Batch $batch)
    {
        return response()->json($batch->schedules()->with('subject', 'teacher')->get());
    }

    public function transfer(Request $request, Batch $batch)
    {
        $validated = $request->validate([
            'target_batch_id' => 'required|different:batch_id|exists:batches,id',
            'student_ids' => 'nullable|array',
            'student_ids.*' => 'exists:students,id',
        ]);

        $targetBatch = Batch::findOrFail($validated['target_batch_id']);
        $studentIds = $validated['student_ids'] ?? [];

        if (empty($studentIds)) {
            $transferred = $batch->enrollments()->count();
            $batch->enrollments()->update(['batch_id' => $targetBatch->id]);
        } else {
            $transferred = count($studentIds);
            $batch->enrollments()
                ->whereIn('student_id', $studentIds)
                ->update(['batch_id' => $targetBatch->id]);
        }

        return response()->json([
            'message' => "{$transferred} student(s) transferred to batch '{$targetBatch->name}'.",
            'transferred_count' => $transferred,
            'target_batch_id' => $targetBatch->id,
            'target_batch_name' => $targetBatch->name,
        ]);
    }

    public function merge(Request $request, Batch $batch)
    {
        $validated = $request->validate([
            'target_batch_id' => 'required|different:batch_id|exists:batches,id',
        ]);

        $targetBatch = Batch::findOrFail($validated['target_batch_id']);
        $transferCount = $batch->enrollments()->count();
        $batch->enrollments()->update(['batch_id' => $targetBatch->id]);
        $batch->delete();

        return response()->json([
            'message' => "Batch '{$batch->name}' merged into '{$targetBatch->name}' — {$transferCount} student(s) transferred.",
            'transferred_count' => $transferCount,
            'target_batch_id' => $targetBatch->id,
        ]);
    }
}