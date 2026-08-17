<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\Auditable;

class Payment extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'student_id',
        'enrollment_id',
        'payment_month',
        'payment_year',
        'amount',
        'discount',
        'due_amount',
        'paid_amount',
        'payment_method',
        'transaction_id',
        'payment_date',
        'status',
        'received_by',
        'notes',
    ];

    protected $casts = [
        'payment_date' => 'date',
        'amount' => 'decimal:2',
        'discount' => 'decimal:2',
        'due_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }

    public function receivedBy(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'received_by');
    }
}