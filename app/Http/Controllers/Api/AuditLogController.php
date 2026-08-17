<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request)
    {
        $q = AuditLog::with(['user']);

        if ($request->filled('action')) {
            $q->where('action', $request->action);
        }

        if ($request->filled('auditable_type')) {
            $q->where('auditable_type', $request->auditable_type);
        }

        if ($request->filled('user_id')) {
            $q->where('user_id', $request->user_id);
        }

        if ($request->filled('from') && $request->filled('to')) {
            $q->whereBetween('created_at', [$request->from . ' 00:00:00', $request->to . ' 23:59:59']);
        } elseif ($request->filled('date')) {
            $q->whereDate('created_at', $request->date);
        }

        if ($request->boolean('export')) {
            return $this->exportCsv($q);
        }

        $logs = $q->orderByDesc('created_at')->paginate($request->get('per_page', 50));

        return response()->json($logs);
    }

    public function show(int $id)
    {
        $log = AuditLog::with('user')->findOrFail($id);
        return response()->json($log);
    }

    private function exportCsv($query)
    {
        $logs = $query->limit(10000)->get();
        $csv = ["ID,Date,User,Action,Model,Old Values,New Values,IP"];

        foreach ($logs as $log) {
            $csv[] = sprintf(
                '%d,%s,"%s",%s,%s,"%s","%s",%s',
                $log->id,
                $log->created_at->format('Y-m-d H:i:s'),
                $log->user?->name ?? 'System',
                $log->action,
                class_basename($log->auditable_type ?? ''),
                json_encode($log->old_values ?? []),
                json_encode($log->new_values ?? []),
                $log->ip_address ?? '',
            );
        }

        $content = implode("\n", $csv);

        return response()->streamDownload(
            fn () => print($content),
            'audit_log_' . now()->format('Y-m-d') . '.csv',
            ['Content-Type' => 'text/csv']
        );
    }

    public function models()
    {
        $models = AuditLog::selectRaw('auditable_type, COUNT(*) as count')
            ->groupBy('auditable_type')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($row) => [
                'type' => $row->auditable_type,
                'name' => class_basename($row->auditable_type),
                'count' => $row->count,
            ]);

        return response()->json($models);
    }
}