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
use App\Http\Controllers\Api\StudyMaterialController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ImportExportController;
use App\Http\Controllers\Api\NoticeController;
use App\Http\Controllers\Api\SystemNotificationController;
use App\Http\Controllers\Api\AcademicCalendarController;
use App\Http\Controllers\Api\TeacherAttendanceController;
use App\Http\Controllers\Api\TeacherLeaveController;
use App\Http\Controllers\Api\StudentDocumentController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\StudentAuthController;
use App\Http\Controllers\Api\StudentPortalController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\DashboardController;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0',
    ]);
});

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:auth');
Route::post('/student/login', [StudentAuthController::class, 'login']);

Route::middleware('auth:student-api', 'throttle:api')->group(function () {
    Route::post('/student/logout', [StudentAuthController::class, 'logout']);
    Route::get('/student/me', [StudentAuthController::class, 'me']);
    Route::get('/student/profile', [StudentAuthController::class, 'profile']);
    Route::get('/student/attendance', [StudentAuthController::class, 'attendance']);
    Route::get('/student/payments', [StudentAuthController::class, 'payments']);
    Route::get('/student/results', [StudentAuthController::class, 'results']);
    Route::get('/student/notices', [StudentAuthController::class, 'noticeBoard']);
    Route::get('/student/grade-card', [StudentPortalController::class, 'gradeCard']);
});

Route::middleware('auth:sanctum', 'throttle:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::apiResource('students', StudentController::class);
    Route::post('/students/import', [ImportExportController::class, 'importStudents'])->middleware('throttle:import');
    Route::get('/students/export', [ImportExportController::class, 'exportStudents']);
    Route::get('/students/template', [ImportExportController::class, 'downloadTemplate']);
    Route::get('/students/{student}/enrollments', [StudentController::class, 'enrollments']);
    Route::get('/students/{student}/payments', [StudentController::class, 'payments']);
    Route::get('/students/{student}/attendance', [StudentController::class, 'attendance']);
    Route::get('/students/{student}/id-card', [ReportController::class, 'studentIdCard']);
    Route::get('/students/{student}/report', [ReportController::class, 'studentReport']);

    Route::apiResource('courses', CourseController::class);
    Route::get('/courses/{course}/batches', [CourseController::class, 'batches']);
    Route::get('/courses/{course}/subjects', [CourseController::class, 'subjects']);

    Route::apiResource('batches', BatchController::class);
Route::get('/batches/{batch}/students', [BatchController::class, 'students']);
    Route::get('/batches/{batch}/schedule', [BatchController::class, 'schedule']);
    Route::post('/batches/{batch}/transfer', [BatchController::class, 'transfer']);
    Route::post('/batches/{batch}/merge', [BatchController::class, 'merge']);
    Route::get('/batches/{batch}/id-cards', [ReportController::class, 'batchIdCards']);

    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('study-materials', StudyMaterialController::class);
    Route::apiResource('teachers', TeacherController::class);
    Route::apiResource('enrollments', EnrollmentController::class);

    Route::apiResource('attendance', AttendanceController::class);
    Route::get('/attendance/batch/{batchId}', [AttendanceController::class, 'byBatch']);
    Route::post('/attendance/mark-multiple', [AttendanceController::class, 'markMultiple']);
    Route::get('/attendance/sheet', [ReportController::class, 'attendanceSheet']);

    Route::apiResource('payments', PaymentController::class);
    Route::get('/payments/student/{studentId}', [PaymentController::class, 'byStudent']);
    Route::get('/payments/due', [PaymentController::class, 'duePayments']);
    Route::get('/payments/{payment}/receipt', [ReportController::class, 'paymentReceipt']);

    Route::apiResource('expenses', ExpenseController::class);
    Route::get('/expenses/categories', [ExpenseController::class, 'categories']);
    Route::get('/expense-categories', [ExpenseController::class, 'categories']);
    Route::post('/expense-categories', [ExpenseController::class, 'storeCategory']);
    Route::delete('/expense-categories/{id}', [ExpenseController::class, 'deleteCategory']);

    Route::apiResource('exams', ExamController::class);
    Route::get('/exams/{exam}/students', [ExamController::class, 'students']);
    Route::get('/exams/{exam}/rank-list', [ExamController::class, 'rankList']);
    Route::post('/exams/{exam}/marks', [MarkController::class, 'store']);
    Route::get('/exams/{exam}/result', [ReportController::class, 'examResult']);

    Route::apiResource('marks', MarkController::class);
    Route::post('/marks/bulk', [MarkController::class, 'bulkStore']);

    Route::apiResource('notices', NoticeController::class);
    Route::apiResource('academic-calendars', AcademicCalendarController::class)->except(['show']);
    Route::apiResource('teacher-attendances', TeacherAttendanceController::class)->only(['index', 'store']);
    Route::post('/teacher-attendances/bulk', [TeacherAttendanceController::class, 'bulkStore']);

    Route::get('/teacher-leaves', [TeacherLeaveController::class, 'index']);
    Route::post('/teacher-leaves', [TeacherLeaveController::class, 'store']);
    Route::post('/teacher-leaves/{teacherLeave}/approve', [TeacherLeaveController::class, 'approve']);
    Route::post('/teacher-leaves/{teacherLeave}/reject', [TeacherLeaveController::class, 'reject']);

    Route::get('/student-documents', [StudentDocumentController::class, 'index']);
    Route::post('/student-documents', [StudentDocumentController::class, 'store']);
    Route::get('/student-documents/{studentDocument}', [StudentDocumentController::class, 'show']);
    Route::delete('/student-documents/{studentDocument}', [StudentDocumentController::class, 'destroy']);
    Route::get('/student-documents/{studentDocument}/download', [StudentDocumentController::class, 'download']);

    Route::apiResource('schedules', ScheduleController::class);
    Route::get('/schedules/batch/{batch}', [ScheduleController::class, 'batchSchedule']);

    Route::get('/students/{student}/guardian-contacts', [StudentController::class, 'guardianContacts']);

    Route::get('/settings', [DashboardController::class, 'settings']);
    Route::post('/settings', [DashboardController::class, 'saveSettings']);

    Route::get('/notifications', [SystemNotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [SystemNotificationController::class, 'unreadCount']);
    Route::post('/notifications/mark-all-read', [SystemNotificationController::class, 'markAllAsRead']);
    Route::patch('/notifications/{notification}/read', [SystemNotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{notification}', [SystemNotificationController::class, 'destroy']);

    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/{user}', [UserController::class, 'show']);
    Route::put('/users/{user}/roles', [UserController::class, 'updateRoles']);

    Route::get('/audit-logs', [AuditLogController::class, 'index']);
    Route::get('/audit-logs/models', [AuditLogController::class, 'models']);
    Route::get('/audit-logs/export', [AuditLogController::class, 'index']);
    Route::get('/audit-logs/{id}', [AuditLogController::class, 'show']);

    Route::middleware('can:manage-roles')->group(function () {
        Route::apiResource('roles', RoleController::class);
        Route::apiResource('permissions', PermissionController::class);
    });
});