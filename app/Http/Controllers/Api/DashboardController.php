<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Batch;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\Attendance;
use App\Models\Enrollment;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();

        $totalStudents = Student::where('status', 'active')->count();
        $totalBatches = Batch::where('is_active', true)->count();
        $totalTeachers = Teacher::where('status', 'active')->count();

        $dueStudentsCount = Enrollment::where('enrollments.status', 'active')
            ->leftJoin('payments', function ($join) {
                $join->on('enrollments.id', '=', 'payments.enrollment_id')
                    ->where('payments.status', '=', 'completed');
            })
            ->selectRaw('enrollments.id, enrollments.enrollment_date, enrollments.monthly_fee, SUM(payments.paid_amount) as total_paid')
            ->groupBy('enrollments.id', 'enrollments.enrollment_date', 'enrollments.monthly_fee')
            ->get()
            ->filter(fn($row) => ($row->monthly_fee * (Carbon::parse($row->enrollment_date)->diffInMonths(now()) + 1) - ($row->total_paid ?? 0)) > 0)
            ->count();

        $dueAmountTotal = Enrollment::where('enrollments.status', 'active')
            ->leftJoin('payments', function ($join) {
                $join->on('enrollments.id', '=', 'payments.enrollment_id')
                    ->where('payments.status', '=', 'completed');
            })
            ->selectRaw('enrollments.id, enrollments.enrollment_date, enrollments.monthly_fee, SUM(payments.paid_amount) as total_paid')
            ->groupBy('enrollments.id', 'enrollments.enrollment_date', 'enrollments.monthly_fee')
            ->get()
            ->sum(fn($row) => max(0, $row->monthly_fee * (Carbon::parse($row->enrollment_date)->diffInMonths(now()) + 1) - ($row->total_paid ?? 0)));

        $todayPayments = Payment::where('status', 'completed')
            ->whereDate('payment_date', $today)
            ->sum('paid_amount');

        $monthlyPayments = Payment::where('status', 'completed')
            ->whereDate('payment_date', '>=', $thisMonth)
            ->sum('paid_amount');

        $monthlyExpenses = Expense::whereDate('expense_date', '>=', $thisMonth)
            ->sum('amount');

        $todayAttendance = Attendance::whereDate('date', $today)
            ->where('status', 'present')
            ->count();

        $totalAttendance = Attendance::whereDate('date', $today)->count();
        $attendancePercentage = $totalAttendance > 0 ? round(($todayAttendance / $totalAttendance) * 100, 1) : 0;

        $recentPayments = Payment::with('student')
            ->where('status', 'completed')
            ->orderBy('payment_date', 'desc')
            ->limit(10)
            ->get();

        $recentStudents = Student::orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $monthlyData = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = Carbon::now()->subMonths($i)->startOfMonth();
            $monthEnd = Carbon::now()->subMonths($i)->endOfMonth();

            $monthlyData[] = [
                'month' => Carbon::now()->subMonths($i)->format('M Y'),
                'income' => Payment::where('status', 'completed')
                    ->whereBetween('payment_date', [$monthStart, $monthEnd])
                    ->sum('paid_amount'),
                'expense' => Expense::whereBetween('expense_date', [$monthStart, $monthEnd])
                    ->sum('amount'),
            ];
        }

        return response()->json([
            'stats' => [
                'total_students' => $totalStudents,
                'total_teachers' => $totalTeachers,
                'total_batches' => $totalBatches,
                'today_collection' => $todayPayments,
                'monthly_collection' => $monthlyPayments,
                'monthly_expenses' => $monthlyExpenses,
                'net_income' => $monthlyPayments - $monthlyExpenses,
                'due_students' => $dueStudentsCount,
                'due_amount' => $dueAmountTotal,
                'today_attendance' => $todayAttendance,
                'total_attendance' => $totalAttendance,
                'attendance_percentage' => $attendancePercentage,
            ],
            'recent_payments' => $recentPayments,
            'recent_students' => $recentStudents,
            'monthly_data' => $monthlyData,
        ]);
    }

    public function settings()
    {
        $settings = \App\Models\Setting::pluck('value', 'key')->toArray();
        return response()->json($settings);
    }

    public function saveSettings(Request $request)
    {
        $section = $request->input('section');
        $settingsToSave = $request->except(['section']);

        foreach ($settingsToSave as $key => $value) {
            \App\Models\Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'section' => $section]
            );
        }

        return response()->json(['message' => 'Settings saved successfully']);
    }
}