<?php

namespace App\Traits;

use App\Models\AuditLog;
use Illuminate\Support\Str;

trait Auditable
{
    protected static bool $auditEnabled = true;

    public static function disableAudit(): void
    {
        static::$auditEnabled = false;
    }

    public static function enableAudit(): void
    {
        static::$auditEnabled = true;
    }

    protected static function bootAuditable(): void
    {
        $modelClass = static::class;

        static::created(function ($model) use ($modelClass) {
            if (!static::$auditEnabled) return;
            static::createAudit($modelClass, $model->getKey(), 'created', null, $model->attributesToArray());
        });

        static::updated(function ($model) use ($modelClass) {
            if (!static::$auditEnabled) return;
            $changes = $model->getChanges();
            $old = array_intersect_key($model->getOriginal(), $changes);
            $new = array_intersect_key($changes, array_flip($model->getFillable()));
            if (!empty($new)) {
                static::createAudit($modelClass, $model->getKey(), 'updated',
                    static::sanitizeAuditData($old), static::sanitizeAuditData($new));
            }
        });

        static::deleted(function ($model) use ($modelClass) {
            if (!static::$auditEnabled) return;
            static::createAudit($modelClass, $model->getKey(), 'deleted', static::sanitizeAuditData($model->attributesToArray()), null);
        });
    }

    protected static function createAudit(string $type, int|string $id, string $action, ?array $old, ?array $new): void
    {
        try {
            $user = auth()->user();
            AuditLog::create([
                'auditable_type' => $type,
                'auditable_id' => $id,
                'user_id' => $user?->id,
                'user_type' => $user ? get_class($user) : null,
                'action' => $action,
                'old_values' => $old,
                'new_values' => $new,
                'ip_address' => request()->ip(),
                'user_agent' => mb_substr(request()->userAgent() ?? '', 0, 500),
                'created_at' => now(),
            ]);
        } catch (\Throwable) {
            // Non-blocking — audit failures must not break transactions
        }
    }

    protected static function sanitizeAuditData(array $data): array
    {
        $hidden = ['password', 'token', 'secret', 'api_key', 'private_key', 'secret_key', 'secret_token'];

        foreach ($data as $k => $v) {
            if (in_array(strtolower($k), $hidden, true) && $v !== null) {
                $data[$k] = is_string($v) ? Str::mask($v, '*', 0, max(4, strlen($v) - 4)) : '***';
            }
        }

        return $data;
    }

    public function auditLogs(): \Illuminate\Database\Eloquent\Relations\MorphMany
    {
        return $this->morphMany(AuditLog::class, 'auditable');
    }
}