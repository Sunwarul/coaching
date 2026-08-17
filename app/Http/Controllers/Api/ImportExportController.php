<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Imports\StudentsImport;
use App\Exports\StudentsExport;
use App\Models\Student;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ImportExportController extends Controller
{
    public function importStudents(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:10240',
        ]);

        $import = new StudentsImport();
        Excel::import($import, $request->file('file'));

        return response()->json([
            'message' => 'Students imported successfully.',
        ], 201);
    }

    public function exportStudents()
    {
        return Excel::download(new StudentsExport, 'students-' . date('Y-m-d') . '.xlsx');
    }

    public function downloadTemplate()
    {
        $headers = ['name', 'phone', 'email', 'address', 'date_of_birth', 'blood_group', 'gender', 'religion', 'institution', 'guardian_name', 'guardian_phone', 'guardian_relation', 'status'];

        $sample = [
            ['John Doe', '01712345678', 'john@example.com', 'Dhaka, Bangladesh', '2005-01-15', 'O+', 'male', 'Islam', 'Dhaka College', 'Mr. Rahman', '01812345678', 'Father', 'active'],
            ['Jane Akter', '01912345678', 'jane@example.com', 'Chittagong, Bangladesh', '2004-06-20', 'A+', 'female', 'Hinduism', 'Govt. College', 'Mrs. Akter', '01712345679', 'Mother', 'active'],
        ];

        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->fromArray($headers, null, 'A1');
        $sheet->fromArray($sample, null, 'A2');

        foreach (range('A', 'M') as $col) {
            $sheet->getColumnDimension($col)->setWidth(18);
        }

        $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
        $tempPath = storage_path('app/templates/student-import-template.xlsx');
        if (!is_dir(dirname($tempPath))) mkdir(dirname($tempPath), 0755, true);
        $writer->save($tempPath);

        return response()->download($tempPath, 'student-import-template.xlsx', [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }
}