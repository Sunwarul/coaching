<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Student;
use App\Models\Course;
use App\Models\Batch;
use App\Models\Teacher;
use App\Models\Subject;
use App\Models\Enrollment;
use App\Models\Attendance;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Exam;
use App\Models\Mark;
use App\Models\Setting;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->command->info('Starting comprehensive seeding...');
        
        $this->call([
            SettingsSeeder::class,
            RolesPermissionsSeeder::class,
            UsersSeeder::class,
            ExpenseCategoriesSeeder::class,
            TeachersSeeder::class,
            CoursesSeeder::class,
            BatchesSeeder::class,
            SubjectsSeeder::class,
            StudentsSeeder::class,
            EnrollmentsSeeder::class,
            PaymentsSeeder::class,
            ExpensesSeeder::class,
            AttendanceSeeder::class,
            ExamsSeeder::class,
            MarksSeeder::class,
        ]);

        $this->command->info('Seeding completed successfully!');
    }
}