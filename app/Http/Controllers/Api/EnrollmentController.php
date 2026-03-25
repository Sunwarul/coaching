<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\Batch;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    public function index(Request $request)
    {
        $query = Enrollment::with('student', 'batch.course');
        
        if ($request->has('batch_id')) {
            $query->where('batch_id', $request->batch_id);
        }
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        return response()->json($query->orderBy('enrollment_date', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'batch_id' => 'required|exists:batches,id',
            'enrollment_date' => 'required|date',
            'admission_fee' => 'nullable|numeric|min:0',
            'monthly_fee' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'discount_reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $enrollment = Enrollment::create($validated);
        
        Batch::find($validated['batch_id'])->increment('current_seats');

        return response()->json(['enrollment' => $enrollment->load('student', 'batch.course'), 'message' => 'Enrollment created successfully'], 201);
    }

    public function show(Enrollment $enrollment)
    {
        return response()->json($enrollment->load('student', 'batch.course', 'payments'));
    }

    public function update(Request $request, Enrollment $enrollment)
    {
        $validated = $request->validate([
            'enrollment_date' => 'sometimes|date',
            'admission_fee' => 'nullable|numeric|min:0',
            'monthly_fee' => 'sometimes|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'discount_reason' => 'nullable|string',
            'status' => 'sometimes|in:active,completed,dropped',
            'notes' => 'nullable|string',
        ]);

        $enrollment->update($validated);

        return response()->json(['enrollment' => $enrollment->fresh()->load('student', 'batch.course'), 'message' => 'Enrollment updated successfully']);
    }

    public function destroy(Enrollment $enrollment)
    {
        $batch = $enrollment->batch;
        $enrollment->delete();
        $batch->decrement('current_seats');

        return response()->json(['message' => 'Enrollment deleted successfully']);
    }
}