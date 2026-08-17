<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GuardianContact extends Model
{
    protected $fillable = ['student_id', 'name', 'phone', 'email', 'relation', 'is_emergency'];

    protected $casts = ['is_emergency' => 'boolean'];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}