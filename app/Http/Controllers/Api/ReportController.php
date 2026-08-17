<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Payment;
use App\Models\Exam;
use App\Models\Batch;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class ReportController extends Controller
{
    public function studentIdCard(Student $student)
    {
        $student->load('enrollments.batch.course');
        $setting = \App\Models\Setting::getSettings();

        $pdf = Pdf::loadView('pdf.student-id-card', [
            'student' => $student,
            'setting' => $setting,
        ]);

        $pdf->setPaper([0, 0, 215.9, 339.1], 'portrait');

        return $pdf->download("ID-Card-{$student->student_id}.pdf");
    }

    public function paymentReceipt(Payment $payment)
    {
        $payment->load('student', 'enrollment.batch.course');
        $setting = \App\Models\Setting::getSettings();

        $pdf = Pdf::loadView('pdf.payment-receipt', [
            'payment' => $payment,
            'setting' => $setting,
        ]);

        $pdf->setPaper('A5', 'portrait');

        return $pdf->download("Receipt-{$payment->id}-{$payment->student_id}.pdf");
    }

    public function examResult(Exam $exam)
    {
        $exam->load('batch.course');
        $marks = \App\Models\Mark::with('student')->where('exam_id', $exam->id)->get();
        $setting = \App\Models\Setting::getSettings();

        $pdf = Pdf::loadView('pdf.exam-result', [
            'exam' => $exam,
            'marks' => $marks,
            'setting' => $setting,
        ]);

        $pdf->setPaper('A4', 'landscape');

        return $pdf->download("Result-{$exam->title}-{$exam->exam_date}.pdf");
    }

    public function attendanceSheet(Request $request)
    {
        $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'date' => 'required|date',
        ]);

        $batch = Batch::with('course', 'students')->findOrFail($request->batch_id);
        $date = $request->date;

        $attendances = Attendance::where('batch_id', $request->batch_id)
            ->whereDate('date', $date)
            ->get()
            ->keyBy('student_id');

        $setting = \App\Models\Setting::getSettings();

        $pdf = Pdf::loadView('pdf.attendance-sheet', [
            'batch' => $batch,
            'date' => $date,
            'attendances' => $attendances,
            'setting' => $setting,
        ]);

        $pdf->setPaper('A4', 'portrait');

        return $pdf->download("Attendance-{$batch->batch_code}-{$date}.pdf");
    }

    public function batchIdCards(Batch $batch)
    {
        $batch->load('course', 'students');

        if ($batch->students->isEmpty()) {
            return response()->json(['message' => 'No students in this batch.'], 422);
        }

        $setting = \App\Models\Setting::getSettings();

        $pdf = Pdf::loadView('pdf.batch-id-cards', [
            'batch' => $batch,
            'setting' => $setting,
        ]);

        $pdf->setPaper([0, 0, 215.9, 339.1], 'portrait');

        return $pdf->download("Batch-{$batch->batch_code}-ID-Cards.pdf");
    }

    public function studentReport(Student $student)
    {
        $student->load([
            'enrollments.batch.course',
            'payments',
            'attendance',
        ]);

        $setting = \App\Models\Setting::getSettings();

        $totalPaid = $student->payments->sum('paid_amount');
        $totalDue = $student->enrollments->sum('monthly_fee') - $totalPaid;
        $present = $student->attendance->where('status', 'present')->count();
        $absent = $student->attendance->where('status', 'absent')->count();
        $total = $student->attendance->count();
        $attendancePct = $total > 0 ? round(($present / $total) * 100, 1) : 0;

        $pdf = Pdf::loadView('pdf.student-report', [
            'student' => $student,
            'setting' => $setting,
            'totalPaid' => $totalPaid,
            'totalDue' => max(0, $totalDue),
            'attendancePct' => $attendancePct,
            'present' => $present,
            'absent' => $absent,
        ]);

        $pdf->setPaper('A4', 'portrait');

        return $pdf->download("Student-Report-{$student->student_id}.pdf");
    }
}