<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use Illuminate\Http\Request;

class ExamController extends Controller
{
    public function index(Request $request)
    {
        $query = Exam::with('batch.course');
        
        if ($request->has('batch_id')) {
            $query->where('batch_id', $request->batch_id);
        }
        
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }
        
        if (!$request->has('include_inactive')) {
            $query->where('is_active', true);
        }
        
        return response()->json($query->orderBy('exam_date', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'title' => 'required|string|max:255',
            'type' => 'required|in:weekly,monthly,model_test,final,quiz',
            'exam_date' => 'required|date',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'total_mark' => 'nullable|integer|min:1',
            'description' => 'nullable|string',
        ]);

        $exam = Exam::create($validated);

        return response()->json(['exam' => $exam->load('batch.course'), 'message' => 'Exam scheduled successfully'], 201);
    }

    public function show(Exam $exam)
    {
        return response()->json($exam->load('batch.course', 'marks.student', 'marks.subject'));
    }

    public function update(Request $request, Exam $exam)
    {
        $validated = $request->validate([
            'batch_id' => 'sometimes|exists:batches,id',
            'title' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:weekly,monthly,model_test,final,quiz',
            'exam_date' => 'sometimes|date',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'total_mark' => 'nullable|integer|min:1',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $exam->update($validated);

        return response()->json(['exam' => $exam->fresh()->load('batch.course'), 'message' => 'Exam updated successfully']);
    }

    public function destroy(Exam $exam)
    {
        $exam->delete();

        return response()->json(['message' => 'Exam deleted successfully']);
    }

    public function students(Exam $exam)
    {
        $students = $exam->batch->enrollments()->with('student')->get();
        
        return response()->json($students);
    }
}