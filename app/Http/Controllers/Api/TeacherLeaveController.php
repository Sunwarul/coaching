<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TeacherLeave;
use Illuminate\Http\Request;

class TeacherLeaveController extends Controller
{
    public function index(Request $request)
    {
        $q = TeacherLeave::with('teacher', 'approver');

        if ($request->filled('teacher_id')) {
            $q->where('teacher_id', $request->teacher_id);
        }

        if ($request->filled('status')) {
            $q->where('status', $request->status);
        }

        $q->orderByDesc('created_at');
        $leaves = $q->paginate($request->get('per_page', 20));

        return response()->json($leaves);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'teacher_id' => 'required|exists:teachers,id',
            'from_date' => 'required|date|after_or_equal:today',
            'to_date' => 'required|date|after_or_equal:from_date',
            'reason' => 'nullable|string|max:500',
        ]);

        $leave = TeacherLeave::create($validated);

        return response()->json(['leave' => $leave->load('teacher'), 'message' => 'Leave request submitted.'], 201);
    }

    public function approve(TeacherLeave $teacherLeave)
    {
        if ($teacherLeave->status !== 'pending') {
            return response()->json(['message' => 'Leave already processed.'], 422);
        }
        $teacherLeave->approve(request()->user()?->id);
        return response()->json(['leave' => $teacherLeave->fresh()->load('teacher', 'approver'), 'message' => 'Leave approved.']);
    }

    public function reject(TeacherLeave $teacherLeave)
    {
        if ($teacherLeave->status !== 'pending') {
            return response()->json(['message' => 'Leave already processed.'], 422);
        }
        $teacherLeave->reject(request()->user()?->id);
        return response()->json(['leave' => $teacherLeave->fresh()->load('teacher', 'approver'), 'message' => 'Leave rejected.']);
    }
}