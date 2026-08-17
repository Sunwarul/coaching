<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicCalendar;
use Illuminate\Http\Request;

class AcademicCalendarController extends Controller
{
    public function index(Request $request)
    {
        $q = AcademicCalendar::query();

        if ($request->year) {
            $q->whereYear('date', $request->year);
        }

        if ($request->month) {
            $q->whereMonth('date', $request->month);
        }

        if ($request->type) {
            $q->where('type', $request->type);
        }

        $events = $q->orderBy('date')->get();

        return response()->json($events);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'title' => 'required|string|max:255',
            'type' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'is_recurring' => 'sometimes|boolean',
        ]);

        $calendar = AcademicCalendar::create($validated);

        return response()->json($calendar, 201);
    }

    public function update(Request $request, AcademicCalendar $academicCalendar)
    {
        $validated = $request->validate([
            'date' => 'sometimes|date',
            'title' => 'sometimes|string|max:255',
            'type' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'is_recurring' => 'sometimes|boolean',
        ]);

        $academicCalendar->update($validated);

        return response()->json($academicCalendar);
    }

    public function destroy(AcademicCalendar $academicCalendar)
    {
        $academicCalendar->delete();
        return response()->json(['message' => 'Event deleted.']);
    }

    public function holidays(Request $request)
    {
        $holidays = AcademicCalendar::holidays()
            ->whereYear('date', $request->get('year', date('Y')))
            ->orderBy('date')
            ->get();

        return response()->json($holidays);
    }

    public function isHoliday(string $date): bool
    {
        return AcademicCalendar::where('date', $date)->exists();
    }
}