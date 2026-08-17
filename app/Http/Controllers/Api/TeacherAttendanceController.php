<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TeacherAttendance;
use Illuminate\Http\Request;

class TeacherAttendanceController extends Controller
{
    public function index(Request $request)
    {
        $q = TeacherAttendance::with('teacher', 'marker');

        if ($request->teacher_id) {
            $q->where('teacher_id', $request->teacher_id);
        }

        if ($request->from && $request->to) {
            $q->whereBetween('date', [$request->from, $request->to]);
        } elseif ($request->month) {
            $q->whereMonth('date', $request->month)->whereYear('date', $request->year ?? date('Y'));
        } elseif ($request->date) {
            $q->where('date', $request->date);
        }

        if ($request->has('present')) {
            $q->where('present', $request->boolean('present'));
        }

        $records = $q->orderByDesc('date')->paginate($request->get('per_page', 30));

        return response()->json($records);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'teacher_id' => 'required|exists:teachers,id',
            'date' => 'required|date',
            'present' => 'sometimes|boolean',
            'status' => 'nullable|string|max:20',
            'remarks' => 'nullable|string|max:500',
        ]);

        $validated['marked_by'] = $request->user()?->id;

        $record = TeacherAttendance::updateOrCreate(
            ['teacher_id' => $validated['teacher_id'], 'date' => $validated['date']],
            [
                'present' => $validated['present'] ?? false,
                'status' => $validated['status'] ?? ($validated['present'] ?? false ? 'present' : 'absent'),
                'remarks' => $validated['remarks'] ?? null,
                'marked_by' => $validated['marked_by'],
            ]
        );

        return response()->json(['record' => $record->load('teacher'), 'message' => 'Attendance marked.',], 201);
    }

    public function bulkStore(Request $request)
    {
        $validated = $request->validate([
            'records' => 'required|array|min:1',
            'records.*.teacher_id' => 'required|exists:teachers,id',
            'records.*.date' => 'required|date',
            'records.*.present' => 'sometimes|boolean',
            'records.*.status' => 'nullable|string',
            'records.*.remarks' => 'nullable|string',
        ]);

        foreach ($validated['records'] as $record) {
            TeacherAttendance::updateOrCreate(
                ['teacher_id' => $record['teacher_id'], 'date' => $record['date']],
                [
                    'present' => $record['present'] ?? false,
                    'status' => $record['status'] ?? ($record['present'] ?? false ? 'present' : 'absent'),
                    'remarks' => $record['remarks'] ?? null,
                    'marked_by' => $request->user()?->id,
                ]
            );
        }

        return response()->json(['message' => 'Attendance bulk updated.']);
    }
}