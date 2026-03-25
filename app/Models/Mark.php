<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Mark extends Model
{
    use HasFactory;

    protected $fillable = [
        'exam_id',
        'student_id',
        'subject_id',
        'obtained_mark',
        'full_mark',
        'grade',
        'gpa',
        'remarks',
        'entered_by',
    ];

    protected $casts = [
        'obtained_mark' => 'decimal:2',
        'full_mark' => 'decimal:2',
        'gpa' => 'decimal:2',
    ];

    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function enteredBy(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'entered_by');
    }

    public static function calculateGrade($obtainedMark, $fullMark = 100): string
    {
        $percentage = ($obtainedMark / $fullMark) * 100;

        if ($percentage >= 80) return 'A+';
        if ($percentage >= 70) return 'A';
        if ($percentage >= 60) return 'A-';
        if ($percentage >= 50) return 'B';
        if ($percentage >= 40) return 'C';
        if ($percentage >= 33) return 'D';
        return 'F';
    }

    public static function calculateGpa($obtainedMark, $fullMark = 100): float
    {
        $percentage = ($obtainedMark / $fullMark) * 100;

        if ($percentage >= 80) return 5.00;
        if ($percentage >= 70) return 4.00;
        if ($percentage >= 60) return 3.50;
        if ($percentage >= 50) return 3.00;
        if ($percentage >= 40) return 2.00;
        if ($percentage >= 33) return 1.00;
        return 0.00;
    }
}