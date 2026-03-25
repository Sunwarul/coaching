<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\BatchController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\ExamController;
use App\Http\Controllers\Api\MarkController;
use App\Http\Controllers\Api\DashboardController;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    
    Route::get('/dashboard', [DashboardController::class, 'index']);
    
    Route::apiResource('students', StudentController::class);
    Route::get('/students/{student}/enrollments', [StudentController::class, 'enrollments']);
    Route::get('/students/{student}/payments', [StudentController::class, 'payments']);
    Route::get('/students/{student}/attendance', [StudentController::class, 'attendance']);
    
    Route::apiResource('courses', CourseController::class);
    Route::get('/courses/{course}/batches', [CourseController::class, 'batches']);
    Route::get('/courses/{course}/subjects', [CourseController::class, 'subjects']);
    
    Route::apiResource('batches', BatchController::class);
    Route::get('/batches/{batch}/students', [BatchController::class, 'students']);
    Route::get('/batches/{batch}/schedule', [BatchController::class, 'schedule']);
    
    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('teachers', TeacherController::class);
    Route::apiResource('enrollments', EnrollmentController::class);
    Route::apiResource('attendance', AttendanceController::class);
    Route::get('/attendance/batch/{batchId}', [AttendanceController::class, 'byBatch']);
    Route::post('/attendance/mark-multiple', [AttendanceController::class, 'markMultiple']);
    
    Route::apiResource('payments', PaymentController::class);
    Route::get('/payments/student/{studentId}', [PaymentController::class, 'byStudent']);
    Route::get('/payments/due', [PaymentController::class, 'duePayments']);
    
    Route::apiResource('expenses', ExpenseController::class);
    Route::get('/expenses/categories', [ExpenseController::class, 'categories']);
    
    Route::apiResource('exams', ExamController::class);
    Route::get('/exams/{exam}/students', [ExamController::class, 'students']);
    Route::post('/exams/{exam}/marks', [MarkController::class, 'store']);
    
    Route::apiResource('marks', MarkController::class);
    Route::post('/marks/bulk', [MarkController::class, 'bulkStore']);
    
    Route::get('/settings', [DashboardController::class, 'settings']);
    Route::post('/settings', [DashboardController::class, 'saveSettings']);
    
    Route::get('/expense-categories', [ExpenseController::class, 'categories']);
    Route::post('/expense-categories', [ExpenseController::class, 'storeCategory']);
    Route::delete('/expense-categories/{id}', [ExpenseController::class, 'deleteCategory']);
});