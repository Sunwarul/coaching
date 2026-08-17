<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class StudentAuthController extends Controller
{
    public function login(Request $request)
    {
        $validated = $request->validate([
            'identifier' => 'required|string',
            'password' => 'required|string',
        ]);

        $student = \App\Models\Student::where('student_id', $validated['identifier'])
            ->orWhere('phone', $validated['identifier'])
            ->first();

        if (!$student || !$student->password || !Hash::check($validated['password'], $student->password)) {
            throw ValidationException::withMessages(['identifier' => ['Invalid student ID / phone or password.']]);
        }

        $student->update(['last_login_at' => now()]);

        $token = $student->createToken('student-portal')->plainTextToken;

        return response()->json([
            'student' => $student->load('guardianContacts'),
            'token' => $token,
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('guardianContacts', 'enrollments.batch.course'));
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out.']);
    }

    public function attendance(Request $request)
    {
        $student = $request->user();
        $q = $student->attendances()->with('batch');

        if ($request->filled('from') && $request->filled('to')) {
            $q->whereBetween('date', [$request->from, $request->to]);
        } elseif ($request->filled('month') && $request->filled('year')) {
            $q->whereMonth('date', $request->month)->whereYear('date', $request->year);
        } else {
            $q->whereMonth('date', now()->month)->whereYear('date', now()->year);
        }

        return response()->json($q->orderByDesc('date')->paginate(30));
    }

    public function payments(Request $request)
    {
        return response()->json(
            $request->user()->payments()
                ->orderByDesc('payment_date')
                ->paginate(20)
        );
    }

    public function results(Request $request)
    {
        return response()->json(
            $request->user()->marks()
                ->with('exam.batch', 'exam.subject')
                ->orderByDesc('created_at')
                ->paginate(20)
        );
    }

    public function noticeBoard(Request $request)
    {
        $notices = \App\Models\Notice::active()
            ->orderByDesc('is_sticky')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        return response()->json($notices);
    }

    public function profile(Request $request)
    {
        $student = $request->user();
        return response()->json([
            'student' => $student->load('guardianContacts', 'enrollments.batch.course'),
            'stats' => [
                'total_paid' => $student->payments()->where('status', 'paid')->sum('paid_amount'),
                'total_due' => $student->enrollments()->sum('monthly_fee') - $student->payments()->where('status', 'paid')->sum('paid_amount'),
                'attendance_rate' => $this->calcAttendanceRate($student),
                'avg_mark' => round($student->marks()->avg('obtained_mark') ?? 0, 1),
            ],
        ]);
    }

    private function calcAttendanceRate($student)
    {
        $total = $student->attendances()->count();
        if ($total === 0) return 0;
        $present = $student->attendances()->where('status', 'present')->count();
        return round(($present / $total) * 100, 1);
    }
}