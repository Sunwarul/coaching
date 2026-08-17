<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function index(Request $request)
    {
        $q = Schedule::with('batch.course', 'subject', 'teacher');

        if ($request->filled('batch_id')) {
            $q->where('batch_id', $request->batch_id);
        }

        if ($request->filled('day')) {
            $q->forDay($request->day);
        }

        if ($request->filled('teacher_id')) {
            $q->where('teacher_id', $request->teacher_id);
        }

        $schedules = $q->orderBy('start_time')->get();

        return response()->json($schedules);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'subject_id' => 'required|exists:subjects,id',
            'teacher_id' => 'nullable|exists:teachers,id',
            'day' => 'required|in:saturday,sunday,monday,tuesday,wednesday,thursday,friday',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'room' => 'nullable|string|max:50',
        ]);

        $conflict = Schedule::where('batch_id', $validated['batch_id'])
            ->where('day', $validated['day'])
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->exists();

        if ($conflict) {
            return response()->json(['message' => 'Time slot conflict for this batch.'], 422);
        }

        $schedule = Schedule::create($validated);

        return response()->json(['schedule' => $schedule->load('batch.course', 'subject', 'teacher'), 'message' => 'Schedule created.'], 201);
    }

    public function show(Schedule $schedule)
    {
        return response()->json($schedule->load('batch.course', 'subject', 'teacher'));
    }

    public function update(Request $request, Schedule $schedule)
    {
        $validated = $request->validate([
            'subject_id' => 'sometimes|exists:subjects,id',
            'teacher_id' => 'nullable|exists:teachers,id',
            'day' => 'sometimes|in:saturday,sunday,monday,tuesday,wednesday,thursday,friday',
            'start_time' => 'sometimes',
            'end_time' => 'sometimes|after:start_time',
            'room' => 'nullable|string|max:50',
        ]);

        $schedule->update($validated);

        return response()->json(['schedule' => $schedule->fresh()->load('batch.course', 'subject', 'teacher'), 'message' => 'Schedule updated.']);
    }

    public function destroy(Schedule $schedule)
    {
        $schedule->delete();
        return response()->json(['message' => 'Schedule deleted.']);
    }

    public function batchSchedule(\App\Models\Batch $batch)
    {
        return response()->json(
            Schedule::with('subject', 'teacher')
                ->where('batch_id', $batch->id)
                ->orderBy('start_time')
                ->get()
                ->groupBy('day')
        );
    }
}