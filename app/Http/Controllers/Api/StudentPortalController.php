<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class StudentPortalController extends Controller
{
    public function gradeCard(Request $request)
    {
        $student = $request->user();

        $marks = $student->marks()
            ->with('exam.batch', 'exam.subject')
            ->orderByDesc('created_at')
            ->get();

        $stats = [
            'total_tests' => $marks->count(),
            'avg_score' => $marks->count() > 0
                ? round($marks->map(fn($m) => $m->total_mark > 0 ? ($m->obtained_mark / $m->total_mark) * 100 : 0)->avg(), 1)
                : 0,
            'total_attendance' => $student->attendances()->count(),
            'attendance_rate' => $this->attendanceRate($student),
        ];

        $marksBySubject = $marks->groupBy(fn($m) => $m->exam?->subject?->name ?? 'Unknown')->map(fn($group, $subject) => [
            'subject' => $subject,
            'tests' => $group->count(),
            'avg_mark' => round($group->avg('obtained_mark'), 1),
            'total_avg' => round($group->map(fn($m) => $m->total_mark > 0 ? ($m->obtained_mark / $m->total_mark) * 100 : 0)->avg(), 1),
            'marks' => $group->map(fn($m) => [
                'exam' => $m->exam?->title ?? 'Test',
                'date' => $m->exam?->exam_date,
                'obtained' => $m->obtained_mark,
                'total' => $m->total_mark,
                'pct' => $m->total_mark > 0 ? round(($m->obtained_mark / $m->total_mark) * 100, 1) : 0,
                'grade' => $m->grade ?? $this->calcGrade($m->obtained_mark / $m->total_mark * 100),
            ])->values(),
        ])->values();

        $pdf = Pdf::loadView('pdf.grade-card', [
            'student' => $student,
            'marks' => $marks,
            'marksBySubject' => $marksBySubject,
            'stats' => $stats,
            'generated_at' => now()->format('d M Y, h:i A'),
        ]);

        $pdf->setPaper('A4', 'portrait');

        return $pdf->download("GradeCard-{$student->student_id}-" . now()->format('Ymd') . ".pdf");
    }

    private function attendanceRate($student): float
    {
        $total = $student->attendances()->count();
        if ($total === 0) return 0;
        $present = $student->attendances()->where('status', 'present')->count();
        return round(($present / $total) * 100, 1);
    }

    private function calcGrade(float $pct): string
    {
        if ($pct >= 80) return 'A+';
        if ($pct >= 70) return 'A';
        if ($pct >= 60) return 'B';
        if ($pct >= 50) return 'C';
        if ($pct >= 40) return 'D';
        return 'F';
    }
}