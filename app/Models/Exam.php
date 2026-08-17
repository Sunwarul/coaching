<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Exam extends Model
{
    use HasFactory;

    protected $fillable = [
        'batch_id',
        'title',
        'type',
        'exam_date',
        'start_time',
        'end_time',
        'total_mark',
        'passing_mark',
        'description',
        'is_active',
    ];

    protected $casts = [
        'exam_date' => 'date',
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'is_active' => 'boolean',
    ];

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batch::class);
    }

    public function marks(): HasMany
    {
        return $this->hasMany(Mark::class);
    }

    public function students()
    {
        return $this->hasManyThrough(\App\Models\Student::class, \App\Models\Enrollment::class, 'batch_id', 'id', 'batch_id', 'student_id')
            ->distinct();
    }
}