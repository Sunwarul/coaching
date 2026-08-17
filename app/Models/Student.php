<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Laravel\Sanctum\HasApiTokens;
use App\Traits\Auditable;

class Student extends Model
{
    use HasFactory, HasApiTokens, Auditable;

    protected $hidden = ['password'];

    protected $casts = [
        'date_of_birth' => 'date',
        'status' => 'string',
    ];

    protected $fillable = [
        'student_id', 'name', 'photo', 'email', 'phone',
        'date_of_birth', 'blood_group', 'gender', 'religion', 'institution',
        'guardian_name', 'guardian_phone', 'guardian_relation',
        'guardian_email', 'guardian_photo',
        'address', 'qr_code', 'status',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($student) {
            if (empty($student->student_id)) {
                $student->student_id = self::generateStudentId();
            }
        });
    }

    public static function generateStudentId(): string
    {
        $year = date('Y');
        $lastStudent = self::where('student_id', 'like', "{$year}%")
            ->orderBy('student_id', 'desc')
            ->first();

        if ($lastStudent) {
            $lastNumber = (int) substr($lastStudent->student_id, -4);
            $newNumber = $lastNumber + 1;
        } else {
            $newNumber = 1;
        }

        return $year . str_pad($newNumber, 4, '0', STR_PAD_LEFT);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function batches(): BelongsToMany
    {
        return $this->belongsToMany(Batch::class, 'enrollments');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function marks(): HasMany
    {
        return $this->hasMany(Mark::class);
    }

    public function guardianContacts(): HasMany
    {
        return $this->hasMany(GuardianContact::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(StudentDocument::class);
    }

    public function smsLogs(): HasMany
    {
        return $this->hasMany(SmsLog::class);
    }

    public function getActiveEnrollments()
    {
        return $this->enrollments()->where('status', 'active')->get();
    }

    public function getAttendancePercentage($batchId = null): float
    {
        $query = $this->attendances();
        
        if ($batchId) {
            $query->where('batch_id', $batchId);
        }

        $total = $query->count();
        if ($total === 0) return 0;

        $present = $query->where('status', 'present')->count();
        return round(($present / $total) * 100, 2);
    }

    public function getTotalDue(): float
    {
        $totalPaid = $this->payments()->where('status', 'completed')->sum('paid_amount');
        $monthlyFee = $this->enrollments()->where('status', 'active')->sum('monthly_fee');
        
        $enrollments = $this->enrollments()->where('status', 'active')->get();
        $expected = 0;
        
        foreach ($enrollments as $enrollment) {
            $months = now()->diffInMonths($enrollment->enrollment_date) + 1;
            $expected += $enrollment->monthly_fee * $months;
        }

        return max(0, $expected - $totalPaid);
    }
}