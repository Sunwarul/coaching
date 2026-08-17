<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SystemNotification;
use Illuminate\Http\Request;

class SystemNotificationController extends Controller
{
    public function index(Request $request)
    {
        $notifications = SystemNotification::where('user_id', $request->user()?->id)
            ->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($notifications);
    }

    public function unreadCount(Request $request)
    {
        $count = SystemNotification::where('user_id', $request->user()?->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['count' => $count]);
    }

    public function markAsRead(SystemNotification $notification)
    {
        if ($notification->user_id !== request()->user()?->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $notification->markAsRead();
        return response()->json(['message' => 'Marked as read.']);
    }

    public function markAllAsRead(Request $request)
    {
        SystemNotification::where('user_id', $request->user()?->id)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['message' => 'All marked as read.']);
    }

    public function destroy(SystemNotification $notification)
    {
        if ($notification->user_id !== request()->user()?->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $notification->delete();
        return response()->json(['message' => 'Notification deleted.']);
    }
}