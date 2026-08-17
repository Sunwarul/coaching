<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherLeave extends Model
{
    protected $fillable = ['teacher_id', 'from_date', 'to_date', 'reason', 'status', 'approved_by', 'approved_at'];

    protected $casts = [
        'from_date' => 'date',
        'to_date' => 'date',
        'approved_at' => 'datetime',
    ];

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function approve(int $approverId)
    {
        $this->update(['status' => 'approved', 'approved_by' => $approverId, 'approved_at' => now()]);
    }

    public function reject(int $approverId)
    {
        $this->update(['status' => 'rejected', 'approved_by' => $approverId, 'approved_at' => now()]);
    }
}