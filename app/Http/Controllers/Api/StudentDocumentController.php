<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudentDocument;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StudentDocumentController extends Controller
{
    public function index(Request $request)
    {
        $q = StudentDocument::with('student');

        if ($request->filled('student_id')) {
            $q->where('student_id', $request->student_id);
        }

        if ($request->filled('category')) {
            $q->where('category', $request->category);
        }

        if ($request->boolean('expired_only')) {
            $q->whereNotNull('expiry_date')->where('expiry_date', '<', now()->toDateString());
        }

        $documents = $q->orderByDesc('created_at')->paginate($request->get('per_page', 20));

        return response()->json($documents);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'title' => 'required|string|max:255',
            'category' => 'required|in:academic,identity,certificate,photo,other',
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:10240',
            'expiry_date' => 'nullable|date|after:today',
        ]);

        $path = $request->file('file')->store('student-documents', 'public');

        $document = StudentDocument::create([
            'student_id' => $validated['student_id'],
            'title' => $validated['title'],
            'category' => $validated['category'],
            'file_path' => $path,
            'file_type' => $request->file('file')->getClientOriginalExtension(),
            'file_size' => $request->file('file')->getSize(),
            'expiry_date' => $validated['expiry_date'] ?? null,
        ]);

        return response()->json(['document' => $document->load('student'), 'message' => 'Document uploaded.'], 201);
    }

    public function show(StudentDocument $studentDocument)
    {
        return response()->json($studentDocument->load('student'));
    }

    public function destroy(StudentDocument $studentDocument)
    {
        Storage::disk('public')->delete($studentDocument->file_path);
        $studentDocument->delete();
        return response()->json(['message' => 'Document deleted.']);
    }

    public function download(StudentDocument $studentDocument)
    {
        if (!Storage::disk('public')->exists($studentDocument->file_path)) {
            return response()->json(['message' => 'File not found.'], 404);
        }

        return Storage::disk('public')->download(
            $studentDocument->file_path,
            $studentDocument->title . '.' . $studentDocument->file_type
        );
    }
}