<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\GuardianContact;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = Student::with('enrollments.batch.course');

        if ($request->has('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', "%{$term}%")
                  ->orWhere('phone', 'like', "%{$term}%")
                  ->orWhere('student_id', 'like', "%{$term}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('gender')) {
            $query->where('gender', $request->gender);
        }

        if ($request->filled('blood_group')) {
            $query->where('blood_group', $request->blood_group);
        }

        if ($request->filled('institution')) {
            $query->where('institution', 'like', "%{$request->institution}%");
        }

        if ($request->filled('course_id') || $request->filled('batch_id')) {
            $query->whereHas('enrollments', function ($q) use ($request) {
                if ($request->filled('batch_id')) {
                    $q->where('batch_id', $request->batch_id);
                }
                if ($request->filled('course_id')) {
                    $q->whereHas('batch', fn ($bq) => $bq->where('course_id', $request->course_id));
                }
            });
        }

        $sortBy = $request->get('sort_by', 'created_at');
        $sortDir = $request->get('sort_dir', 'desc');
        $allowedSorts = ['name', 'student_id', 'created_at', 'phone', 'status', 'gender', 'institution'];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'asc' ? 'asc' : 'desc');
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $students = $query->paginate($request->get('per_page', 20));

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
            'guardian_email' => 'nullable|email',
            'address' => 'nullable|string',
        ]);

        $student = Student::create($validated);

        if ($request->has('guardian_contacts') && is_array($request->guardian_contacts)) {
            foreach ($request->guardian_contacts as $contact) {
                $student->guardianContacts()->create($contact);
            }
        }

        return response()->json([
            'student' => $student->load('enrollments.batch.course', 'guardianContacts'),
            'message' => 'Student created successfully',
        ], 201);
    }

    public function show(Student $student)
    {
        return response()->json($student->load(
            'enrollments.batch.course',
            'payments',
            'marks',
            'guardianContacts',
        ));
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
            'guardian_email' => 'nullable|email',
            'address' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive,graduated,transferred',
        ]);

        $student->update($validated);

        if ($request->has('guardian_contacts')) {
            $student->guardianContacts()->delete();
            foreach ($request->guardian_contacts as $contact) {
                $student->guardianContacts()->create($contact);
            }
        }

        return response()->json([
            'student' => $student->fresh()->load('enrollments.batch.course', 'guardianContacts'),
            'message' => 'Student updated successfully',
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

    public function guardianContacts(Student $student)
    {
        return response()->json($student->guardianContacts);
    }
}