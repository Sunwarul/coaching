<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notice extends Model
{
    protected $fillable = ['title', 'content', 'category', 'is_sticky', 'is_active', 'created_by', 'expires_at'];

    protected $casts = [
        'is_sticky' => 'boolean',
        'is_active' => 'boolean',
        'expires_at' => 'date',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeActive($q)
    {
        return $q->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now()->toDateString());
            });
    }

    public function scopeSticky($q)
    {
        return $q->where('is_sticky', true);
    }
}