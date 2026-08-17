<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicCalendar extends Model
{
    protected $table = 'academic_calendars';

    protected $fillable = ['date', 'title', 'type', 'description', 'is_recurring'];

    protected $casts = [
        'date' => 'date',
        'is_recurring' => 'boolean',
    ];

    public function scopeHolidays($q)
    {
        return $q->where('type', 'holiday');
    }

    public function scopeEvents($q)
    {
        return $q->where('type', 'event');
    }
}