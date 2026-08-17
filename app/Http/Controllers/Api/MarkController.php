<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mark;
use Illuminate\Http\Request;

class MarkController extends Controller
{
    public function index(Request $request)
    {
        $query = Mark::with('student', 'subject', 'exam');
        
        if ($request->has('exam_id')) {
            $query->where('exam_id', $request->exam_id);
        }
        
        if ($request->has('student_id')) {
            $query->where('student_id', $request->student_id);
        }
        
        if ($request->has('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }
        
        return response()->json($query->orderBy('created_at', 'desc')->paginate(30));
    }

    public function store(Request $request, \App\Models\Exam $exam = null)
    {
        $examId = $exam ? $exam->id : ($request->input('exam_id') ?? $request->route('exam'));

        if ($request->has('marks') && is_array($request->marks)) {
            $exam = \App\Models\Exam::findOrFail($examId);
            $fullMark = $exam->total_mark ?? 100;
            $enteredBy = $request->user()->teacher_id ?? null;

            foreach ($request->marks as $markData) {
                $obtained = is_array($markData) ? ($markData['marks'] ?? $markData['obtained_mark'] ?? 0) : $markData;
                Mark::updateOrCreate(
                    ['exam_id' => $examId, 'student_id' => $markData['student_id'] ?? $markData['id']],
                    [
                        'obtained_mark' => $obtained,
                        'full_mark' => $fullMark,
                        'grade' => Mark::calculateGrade($obtained, $fullMark),
                        'gpa' => Mark::calculateGpa($obtained, $fullMark),
                        'entered_by' => $enteredBy,
                    ]
                );
            }

            return response()->json(['message' => 'Marks saved successfully'], 201);
        }

        $validated = $request->validate([
            'exam_id' => 'required|exists:exams,id',
            'student_id' => 'required|exists:students,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'obtained_mark' => 'required|numeric|min:0',
            'full_mark' => 'nullable|numeric|min:1',
            'remarks' => 'nullable|string',
        ]);

        $validated['full_mark'] = $validated['full_mark'] ?? 100;
        $validated['grade'] = Mark::calculateGrade($validated['obtained_mark'], $validated['full_mark']);
        $validated['gpa'] = Mark::calculateGpa($validated['obtained_mark'], $validated['full_mark']);
        $validated['entered_by'] = $request->user()->teacher_id ?? null;

        $mark = Mark::updateOrCreate(
            ['exam_id' => $validated['exam_id'], 'student_id' => $validated['student_id']],
            $validated
        );

        return response()->json(['mark' => $mark->load('student', 'exam'), 'message' => 'Mark saved successfully'], 201);
    }

    public function show(Mark $mark)
    {
        return response()->json($mark->load('student', 'subject', 'exam', 'enteredBy'));
    }

    public function update(Request $request, Mark $mark)
    {
        $validated = $request->validate([
            'obtained_mark' => 'sometimes|numeric|min:0',
            'full_mark' => 'nullable|numeric|min:1',
            'remarks' => 'nullable|string',
        ]);

        if (isset($validated['obtained_mark'])) {
            $fullMark = $validated['full_mark'] ?? $mark->full_mark;
            $validated['grade'] = Mark::calculateGrade($validated['obtained_mark'], $fullMark);
            $validated['gpa'] = Mark::calculateGpa($validated['obtained_mark'], $fullMark);
        }

        $mark->update($validated);

        return response()->json(['mark' => $mark->fresh()->load('student', 'subject', 'exam'), 'message' => 'Mark updated successfully']);
    }

    public function destroy(Mark $mark)
    {
        $mark->delete();

        return response()->json(['message' => 'Mark deleted successfully']);
    }

    public function bulkStore(Request $request)
    {
        $validated = $request->validate([
            'exam_id' => 'required|exists:exams,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'marks' => 'required|array',
            'marks.*.student_id' => 'required|exists:students,id',
            'marks.*.obtained_mark' => 'required|numeric|min:0',
        ]);

        $exam = \App\Models\Exam::find($validated['exam_id']);
        $fullMark = $validated['full_mark'] ?? $exam->total_mark ?? 100;
        $enteredBy = $request->user()->teacher_id ?? null;

        foreach ($validated['marks'] as $markData) {
            Mark::updateOrCreate(
                [
                    'exam_id' => $validated['exam_id'],
                    'student_id' => $markData['student_id'],
                    'subject_id' => $validated['subject_id']
                ],
                [
                    'obtained_mark' => $markData['obtained_mark'],
                    'full_mark' => $fullMark,
                    'grade' => Mark::calculateGrade($markData['obtained_mark'], $fullMark),
                    'gpa' => Mark::calculateGpa($markData['obtained_mark'], $fullMark),
                    'entered_by' => $enteredBy,
                ]
            );
        }

        return response()->json(['message' => 'Marks saved successfully']);
    }
}