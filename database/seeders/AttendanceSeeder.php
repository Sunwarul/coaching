<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Enrollment;
use App\Models\Batch;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class AttendanceSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding attendance...');
        
        $batches = Batch::where('is_active', true)->get();
        $teachers = Teacher::where('is_active', true)->get();
        $now = Carbon::now();
        
        // Generate attendance for last 15 days
        for ($day = 14; $day >= 0; $day--) {
            $attendanceDate = $now->copy()->subDays($day);
            $dayOfWeek = $attendanceDate->dayOfWeek;
            
            // Skip Fridays (holiday)
            if ($dayOfWeek === 5) {
                $this->command->info("Skipping {$attendanceDate->format('Y-m-d')} (Friday)");
                continue;
            }
            
            foreach ($batches as $batch) {
                $enrollments = Enrollment::where('batch_id', $batch->id)
                    ->where('status', 'active')
                    ->with('student')
                    ->get();
                
                if ($enrollments->isEmpty()) continue;
                
                foreach ($enrollments as $enrollment) {
                    // Attendance rate varies: higher on weekdays
                    $random = rand(0, 100);
                    
                    if ($random < 70) {
                        $status = 'present';
                    } elseif ($random < 90) {
                        $status = 'absent';
                    } elseif ($random < 95) {
                        $status = 'late';
                    } else {
                        $status = 'excused';
                    }
                    
                    Attendance::updateOrCreate(
                        [
                            'student_id' => $enrollment->student_id,
                            'batch_id' => $batch->id,
                            'date' => $attendanceDate->format('Y-m-d'),
                        ],
                        [
                            'status' => $status,
                            'entry_time' => $status === 'present' ? Carbon::parse($batch->start_time)->addMinutes(rand(0, 15))->format('H:i:s') : null,
                            'marked_by' => $teachers->random()->id,
                            'notes' => null,
                            'sms_sent' => $status === 'absent' && rand(0, 10) < 3,
                        ]
                    );
                }
            }
            
            $this->command->info("Created attendance for {$attendanceDate->format('Y-m-d')}");
        }
        
        $this->command->info('Attendance seeded successfully!');
    }
}