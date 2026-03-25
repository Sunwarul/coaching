<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'photo',
        'email',
        'phone',
        'date_of_birth',
        'blood_group',
        'gender',
        'religion',
        'institution',
        'qualification',
        'address',
        'role',
        'salary',
        'joining_date',
        'is_active',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'joining_date' => 'date',
        'salary' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'marked_by');
    }

    public function user()
    {
        return $this->hasOne(User::class);
    }
}