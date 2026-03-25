<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = Student::with('enrollments.batch.course');
        
        if ($request->has('search')) {
            $query->where('name', 'like', "%{$request->search}%")
                ->orWhere('phone', 'like', "%{$request->search}%")
                ->orWhere('student_id', 'like', "%{$request->search}%");
        }
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        $students = $query->orderBy('created_at', 'desc')->paginate(20);
        
        return response()->json($students);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|unique:students,phone',
            'email' => 'nullable|email',
            'date_of_birth' => 'nullable|date',
            'blood_group' => 'nullable|string|max:5',
            'gender' => 'nullable|string|max:20',
            'religion' => 'nullable|string|max:50',
            'institution' => 'nullable|string|max:255',
            'guardian_name' => 'required|string|max:255',
            'guardian_phone' => 'required|string',
            'guardian_relation' => 'nullable|string|max:50',
            'address' => 'nullable|string',
        ]);

        $student = Student::create($validated);

        return response()->json([
            'student' => $student->load('enrollments.batch.course'),
            'message' => 'Student created successfully'
        ], 201);
    }

    public function show(Student $student)
    {
        return response()->json($student->load('enrollments.batch.course', 'payments', 'marks'));
    }

    public function update(Request $request, Student $student)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|unique:students,phone,' . $student->id,
            'email' => 'nullable|email',
            'date_of_birth' => 'nullable|date',
            'blood_group' => 'nullable|string|max:5',
            'gender' => 'nullable|string|max:20',
            'religion' => 'nullable|string|max:50',
            'institution' => 'nullable|string|max:255',
            'guardian_name' => 'sometimes|string|max:255',
            'guardian_phone' => 'sometimes|string',
            'guardian_relation' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive,graduated,transferred',
        ]);

        $student->update($validated);

        return response()->json([
            'student' => $student->fresh(),
            'message' => 'Student updated successfully'
        ]);
    }

    public function destroy(Student $student)
    {
        $student->delete();

        return response()->json(['message' => 'Student deleted successfully']);
    }

    public function enrollments(Student $student)
    {
        return response()->json($student->enrollments()->with('batch.course')->get());
    }

    public function payments(Student $student)
    {
        return response()->json($student->payments()->with('receivedBy')->orderBy('payment_date', 'desc')->get());
    }

    public function attendance(Student $student)
    {
        return response()->json($student->attendances()->orderBy('date', 'desc')->paginate(30));
    }
}