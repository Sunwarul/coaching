<?php

namespace Database\Seeders;

use App\Models\Enrollment;
use App\Models\Batch;
use App\Models\Student;
use App\Models\Course;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class EnrollmentsSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding enrollments...');
        
        $batches = Batch::where('is_active', true)->with('course')->get();
        $activeStudents = Student::where('status', 'active')->get();
        
        $now = Carbon::now();
        $currentYear = $now->year;
        
        foreach ($batches as $batch) {
            $seatsToFill = min($batch->current_seats, $batch->seat_limit);
            $batchStudents = $activeStudents->random(min($seatsToFill, $activeStudents->count()));
            
            $course = $batch->course;
            $monthlyFee = $this->getMonthlyFee($course);
            
            $enrollmentDate = Carbon::parse($batch->start_date);
            $enrollmentMonth = rand(0, 3);
            $enrollmentDate->subMonths($enrollmentMonth);
            
            foreach ($batchStudents as $student) {
                // Check if already enrolled in this batch
                $exists = Enrollment::where('student_id', $student->id)
                    ->where('batch_id', $batch->id)
                    ->exists();
                
                if (!$exists) {
                    $hasDiscount = rand(0, 10) < 3;
                    $discount = $hasDiscount ? rand(100, 500) : 0;
                    
                    Enrollment::create([
                        'student_id' => $student->id,
                        'batch_id' => $batch->id,
                        'enrollment_date' => $enrollmentDate->copy()->format('Y-m-d'),
                        'admission_fee' => 500,
                        'monthly_fee' => $monthlyFee,
                        'discount' => $discount,
                        'discount_reason' => $hasDiscount ? 'Special discount for meritorious student' : null,
                        'status' => 'active',
                        'notes' => null,
                    ]);
                    
                    $this->command->info("Enrolled {$student->name} in {$batch->name}");
                }
            }
        }
        
        $this->command->info('Enrollments seeded successfully!');
    }
    
    private function getMonthlyFee($course)
    {
        $fees = [
            'HSC' => [2500, 3000, 3500],
            'SSC' => [2000, 2500],
            'University' => [4000, 5000, 6000],
            'Job' => [3000, 3500, 4000],
            'Language' => [2000, 2500, 3000],
            'Other' => [2000],
        ];
        
        $levelFees = $fees[$course->level] ?? $fees['Other'];
        return $levelFees[array_rand($levelFees)];
    }
}