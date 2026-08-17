<?php

namespace App\Exports;

use App\Models\Student;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class StudentsExport implements FromCollection, WithHeadings
{
    public function collection()
    {
        return Student::orderBy('name')->get()->map(function ($s) {
            return [
                'name' => $s->name,
                'student_id' => $s->student_id,
                'phone' => $s->phone,
                'email' => $s->email,
                'address' => $s->address,
                'date_of_birth' => $s->date_of_birth,
                'blood_group' => $s->blood_group,
                'gender' => $s->gender,
                'religion' => $s->religion,
                'institution' => $s->institution,
                'guardian_name' => $s->guardian_name,
                'guardian_phone' => $s->guardian_phone,
                'guardian_relation' => $s->guardian_relation,
                'status' => $s->status,
                'created_at' => $s->created_at,
            ];
        });
    }

    public function headings(): array
    {
        return [
            'name', 'student_id', 'phone', 'email', 'address', 'date_of_birth',
            'blood_group', 'gender', 'religion', 'institution', 'guardian_name',
            'guardian_phone', 'guardian_relation', 'status', 'created_at',
        ];
    }
}