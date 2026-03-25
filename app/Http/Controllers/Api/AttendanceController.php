<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Enrollment;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        $query = Attendance::with('student', 'batch');
        
        if ($request->has('batch_id')) {
            $query->where('batch_id', $request->batch_id);
        }
        
        if ($request->has('date')) {
            $query->where('date', $request->date);
        }
        
        return response()->json($query->orderBy('date', 'desc')->paginate(30));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'batch_id' => 'required|exists:batches,id',
            'date' => 'required|date',
            'status' => 'required|in:present,absent,late,excused',
            'entry_time' => 'nullable',
            'notes' => 'nullable|string',
        ]);

        $validated['marked_by'] = $request->user()->teacher_id ?? null;
        
        $attendance = Attendance::updateOrCreate(
            ['student_id' => $validated['student_id'], 'batch_id' => $validated['batch_id'], 'date' => $validated['date']],
            $validated
        );

        return response()->json(['attendance' => $attendance->load('student', 'batch'), 'message' => 'Attendance marked successfully'], 201);
    }

    public function show(Attendance $attendance)
    {
        return response()->json($attendance->load('student', 'batch', 'markedByTeacher'));
    }

    public function byBatch($batchId)
    {
        return response()->json(
            Attendance::where('batch_id', $batchId)
                ->with('student')
                ->orderBy('date', 'desc')
                ->paginate(30)
        );
    }

    public function markMultiple(Request $request)
    {
        $validated = $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'date' => 'required|date',
            'attendances' => 'required|array',
            'attendances.*.student_id' => 'required|exists:students,id',
            'attendances.*.status' => 'required|in:present,absent,late,excused',
        ]);

        $markedBy = $request->user()->teacher_id ?? null;
        
        foreach ($validated['attendances'] as $att) {
            Attendance::updateOrCreate(
                ['student_id' => $att['student_id'], 'batch_id' => $validated['batch_id'], 'date' => $validated['date']],
                [
                    'status' => $att['status'],
                    'marked_by' => $markedBy,
                    'entry_time' => $att['status'] === 'present' ? now() : null,
                ]
            );
        }

        return response()->json(['message' => 'Attendance marked successfully']);
    }
}