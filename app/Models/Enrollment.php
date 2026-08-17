<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\Auditable;

class Enrollment extends Model
{
    use HasFactory, Auditable;

    protected $fillable = [
        'student_id',
        'batch_id',
        'enrollment_date',
        'admission_fee',
        'monthly_fee',
        'discount',
        'discount_reason',
        'status',
        'notes',
    ];

    protected $casts = [
        'enrollment_date' => 'date',
        'admission_fee' => 'decimal:2',
        'monthly_fee' => 'decimal:2',
        'discount' => 'decimal:2',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batch::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function getTotalPaid(): float
    {
        return $this->payments()->where('status', 'completed')->sum('paid_amount');
    }

    public function getDueAmount(): float
    {
        $expected = $this->monthly_fee;
        $paid = $this->getTotalPaid();
        return max(0, $expected - $paid);
    }
}