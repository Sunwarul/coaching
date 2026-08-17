<?php

namespace App\Imports;

use App\Models\Student;
use Illuminate\Support\Facades\Hash;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Carbon\Carbon;

class StudentsImport implements ToModel, WithHeadingRow, WithValidation
{
    public function model(array $row)
    {
        $year = date('Y');
        $count = Student::whereYear('created_at', $year)->count() + 1;
        $studentId = $year . str_pad($count, 4, '0', STR_PAD_LEFT);

        return new Student([
            'name' => $row['name'] ?? $row['student_name'] ?? null,
            'student_id' => $studentId,
            'phone' => $row['phone'] ?? $row['mobile'] ?? null,
            'email' => $row['email'] ?? null,
            'address' => $row['address'] ?? null,
            'date_of_birth' => isset($row['date_of_birth']) ? Carbon::parse($row['date_of_birth'])->format('Y-m-d') : null,
            'blood_group' => $row['blood_group'] ?? null,
            'gender' => $row['gender'] ?? null,
            'religion' => $row['religion'] ?? null,
            'institution' => $row['institution'] ?? null,
            'guardian_name' => $row['guardian_name'] ?? null,
            'guardian_phone' => $row['guardian_phone'] ?? null,
            'guardian_relation' => $row['guardian_relation'] ?? null,
            'status' => $row['status'] ?? 'active',
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string|max:500',
            'date_of_birth' => 'nullable|date',
            'blood_group' => 'nullable|string|max:10',
            'gender' => 'nullable|string|in:male,female,other',
            'religion' => 'nullable|string|max:50',
            'institution' => 'nullable|string|max:255',
            'guardian_name' => 'nullable|string|max:255',
            'guardian_phone' => 'nullable|string|max:20',
            'guardian_relation' => 'nullable|string|max:50',
            'status' => 'nullable|string|in:active,inactive,graduated',
        ];
    }

    public function customValidationMessages(): array
    {
        return [
            'name.required' => 'Student name is required.',
            'phone.required' => 'Phone number is required.',
        ];
    }
}