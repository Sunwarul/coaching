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
            'type' => 'nullable|in:weekly,monthly,model_test,final,quiz',
            'exam_date' => 'required|date',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'total_mark' => 'nullable|integer|min:1',
            'passing_mark' => 'nullable|integer|min:0',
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
            'type' => 'nullable|in:weekly,monthly,model_test,final,quiz',
            'exam_date' => 'sometimes|date',
            'start_time' => 'nullable',
            'end_time' => 'nullable',
            'total_mark' => 'nullable|integer|min:1',
            'passing_mark' => 'nullable|integer|min:0',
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
        $enrollments = $exam->batch->enrollments()->with('student')->get();

        return response()->json($enrollments->map(fn($e) => $e->student));
    }

    public function rankList(Exam $exam)
    {
        $exam->load('marks.student', 'marks.subject');

        $ranked = $exam->marks
            ->map(fn($mark) => [
                'rank' => 0,
                'student_id' => $mark->student_id,
                'student_name' => $mark->student?->name ?? 'Unknown',
                'student_phone' => $mark->student?->phone ?? '',
                'student_id_number' => $mark->student?->student_id ?? '',
                'obtained_mark' => $mark->obtained_mark,
                'total_mark' => $mark->total_mark,
                'percentage' => $mark->total_mark > 0 ? round(($mark->obtained_mark / $mark->total_mark) * 100, 1) : 0,
                'grade' => $mark->grade ?? $this->calcGrade($mark->obtained_mark, $mark->total_mark),
            ])
            ->sortByDesc('percentage')
            ->values()
            ->each(function ($item, $idx) { $item->rank = $idx + 1; });

        return response()->json($ranked);
    }

    private function calcGrade(float $obtained, float $total): string
    {
        if ($total <= 0) return 'N/A';
        $pct = ($obtained / $total) * 100;
        if ($pct >= 80) return 'A+';
        if ($pct >= 70) return 'A';
        if ($pct >= 60) return 'B';
        if ($pct >= 50) return 'C';
        if ($pct >= 40) return 'D';
        return 'F';
    }
}