<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
})->name('home');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    Route::inertia('/students', 'Students/Index')->name('students');
    Route::inertia('/students/create', 'Students/Create')->name('students.create');
    Route::inertia('/students/{id}', 'Students/Show')->name('students.show');
    Route::inertia('/students/{id}/edit', 'Students/Edit')->name('students.edit');
    
    Route::inertia('/courses', 'Courses/Index')->name('courses');
    Route::inertia('/courses/create', 'Courses/Create')->name('courses.create');
    Route::inertia('/courses/{id}', 'Courses/Show')->name('courses.show');
    
    Route::inertia('/batches', 'Batches/Index')->name('batches');
    Route::inertia('/batches/create', 'Batches/Create')->name('batches.create');
    
    Route::inertia('/teachers', 'Teachers/Index')->name('teachers');
    Route::inertia('/teachers/create', 'Teachers/Create')->name('teachers.create');
    
    Route::inertia('/enrollments', 'Enrollments/Index')->name('enrollments');
    Route::inertia('/enrollments/create', 'Enrollments/Create')->name('enrollments.create');
    
    Route::inertia('/attendance', 'Attendance/Index')->name('attendance');
    Route::inertia('/attendance/take', 'Attendance/Take')->name('attendance.take');
    
    Route::inertia('/payments', 'Payments/Index')->name('payments');
    Route::inertia('/payments/create', 'Payments/Create')->name('payments.create');
    
    Route::inertia('/expenses', 'Expenses/Index')->name('expenses');
    Route::inertia('/expenses/create', 'Expenses/Create')->name('expenses.create');
    
    Route::inertia('/exams', 'Exams/Index')->name('exams');
    Route::inertia('/exams/create', 'Exams/Create')->name('exams.create');
    Route::inertia('/exams/{id}/marks', 'Exams/Marks')->name('exams.marks');
    
    Route::inertia('/reports', 'Reports/Index')->name('reports');
    Route::inertia('/settings', 'Settings/Index')->name('settings');
});

require __DIR__.'/auth.php';