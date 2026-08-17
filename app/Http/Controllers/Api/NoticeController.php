<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use Illuminate\Http\Request;

class NoticeController extends Controller
{
    public function index(Request $request)
    {
        $q = Notice::with('creator')->active();

        if ($request->category) {
            $q->where('category', $request->category);
        }

        $q->orderByDesc('is_sticky')->orderByDesc('created_at');

        if ($request->boolean('sticky_only')) {
            $q->sticky();
        }

        $notices = $q->paginate($request->get('per_page', 20));

        return response()->json($notices);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'category' => 'nullable|in:academic,administrative,event,general',
            'is_sticky' => 'sometimes|boolean',
            'expires_at' => 'nullable|date|after:today',
        ]);

        $validated['created_by'] = $request->user()?->id;
        $notice = Notice::create($validated);

        return response()->json(['notice' => $notice->load('creator'), 'message' => 'Notice created.'], 201);
    }

    public function show(Notice $notice)
    {
        return response()->json($notice->load('creator'));
    }

    public function update(Request $request, Notice $notice)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'category' => 'nullable|in:academic,administrative,event,general',
            'is_sticky' => 'sometimes|boolean',
            'is_active' => 'sometimes|boolean',
            'expires_at' => 'nullable|date|after:today',
        ]);

        $notice->update($validated);

        return response()->json(['notice' => $notice->fresh()->load('creator'), 'message' => 'Notice updated.']);
    }

    public function destroy(Notice $notice)
    {
        $notice->delete();
        return response()->json(['message' => 'Notice deleted.']);
    }
}