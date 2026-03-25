<?php

namespace Database\Seeders;

use App\Models\Batch;
use App\Models\Course;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class BatchesSeeder extends Seeder
{
    public function run(): void
    {
        $courses = Course::where('is_active', true)->get();
        $now = Carbon::now();
        $year = $now->year;
        
        $batches = [
            // HSC Science batches
            [
                'course_id' => 1, // HSC Science BN
                'name' => 'HSC-25 Science',
                'batch_code' => "HSC-SCI-{$year}-25",
                'shift' => 'Morning',
                'start_time' => '08:00',
                'end_time' => '12:00',
                'start_date' => "{$year}-01-15",
                'end_date' => "{$year}-12-30",
                'seat_limit' => 30,
                'current_seats' => 28,
                'is_active' => true,
            ],
            [
                'course_id' => 1,
                'name' => 'HSC-26 Science',
                'batch_code' => "HSC-SCI-{$year}-26",
                'shift' => 'Evening',
                'start_time' => '14:00',
                'end_time' => '18:00',
                'start_date' => "{$year}-03-01",
                'end_date' => "{$year}-02-28",
                'seat_limit' => 30,
                'current_seats' => 15,
                'is_active' => true,
            ],
            [
                'course_id' => 2, // HSC Science EN
                'name' => 'HSC-25 Science Eng',
                'batch_code' => "HSC-SCI-ENG-{$year}-25",
                'shift' => 'Morning',
                'start_time' => '09:00',
                'end_time' => '13:00',
                'start_date' => "{$year}-01-10",
                'end_date' => "{$year}-12-25",
                'seat_limit' => 25,
                'current_seats' => 22,
                'is_active' => true,
            ],
            // HSC Business
            [
                'course_id' => 3,
                'name' => 'HSC-25 Business',
                'batch_code' => "HSC-BUS-{$year}-25",
                'shift' => 'Afternoon',
                'start_time' => '13:00',
                'end_time' => '17:00',
                'start_date' => "{$year}-01-20",
                'end_date' => "{$year}-12-30",
                'seat_limit' => 35,
                'current_seats' => 30,
                'is_active' => true,
            ],
            // HSC Humanities
            [
                'course_id' => 4,
                'name' => 'HSC-25 Humanities',
                'batch_code' => "HSC-HUM-{$year}-25",
                'shift' => 'Morning',
                'start_time' => '10:00',
                'end_time' => '14:00',
                'start_date' => "{$year}-02-01",
                'end_date' => "{$year}-12-30",
                'seat_limit' => 30,
                'current_seats' => 18,
                'is_active' => true,
            ],
            // SSC Science
            [
                'course_id' => 5,
                'name' => 'SSC-26 Science',
                'batch_code' => "SSC-SCI-{$year}-26",
                'shift' => 'Morning',
                'start_time' => '08:00',
                'end_time' => '12:00',
                'start_date' => "{$year}-01-05",
                'end_date' => "{$year}-12-20",
                'seat_limit' => 30,
                'current_seats' => 25,
                'is_active' => true,
            ],
            // Engineering Admission
            [
                'course_id' => 8,
                'name' => 'Engineering-25',
                'batch_code' => "ENG-{$year}-25",
                'shift' => 'Morning',
                'start_time' => '07:00',
                'end_time' => '12:00',
                'start_date' => "{$year}-01-10",
                'end_date' => "{$year}-12-15",
                'seat_limit' => 25,
                'current_seats' => 20,
                'is_active' => true,
            ],
            // Medical Admission
            [
                'course_id' => 9,
                'name' => 'Medical-25',
                'batch_code' => "MED-{$year}-25",
                'shift' => 'Evening',
                'start_time' => '14:00',
                'end_time' => '19:00',
                'start_date' => "{$year}-02-01",
                'end_date' => "{$year}-12-30",
                'seat_limit' => 20,
                'current_seats' => 18,
                'is_active' => true,
            ],
            // BCS
            [
                'course_id' => 11,
                'name' => 'BCS-47',
                'batch_code' => "BCS-47",
                'shift' => 'Morning',
                'start_time' => '09:00',
                'end_time' => '14:00',
                'start_date' => "{$year}-03-01",
                'end_date' => "{$year}-10-31",
                'seat_limit' => 40,
                'current_seats' => 35,
                'is_active' => true,
            ],
            // IELTS
            [
                'course_id' => 14,
                'name' => 'IELTS-March-25',
                'batch_code' => "IELTS-{$year}-MAR",
                'shift' => 'Evening',
                'start_time' => '16:00',
                'end_time' => '19:00',
                'start_date' => "{$year}-03-15",
                'end_date' => "{$year}-06-15",
                'seat_limit' => 20,
                'current_seats' => 12,
                'is_active' => true,
            ],
            // English Language
            [
                'course_id' => 13,
                'name' => 'English-Batch-1',
                'batch_code' => "ENG-LANG-{$year}-01",
                'shift' => 'Afternoon',
                'start_time' => '14:00',
                'end_time' => '17:00',
                'start_date' => "{$year}-02-01",
                'end_date' => "{$year}-07-31",
                'seat_limit' => 25,
                'current_seats' => 18,
                'is_active' => true,
            ],
            [
                'course_id' => 13,
                'name' => 'English-Batch-2',
                'batch_code' => "ENG-LANG-{$year}-02",
                'shift' => 'Evening',
                'start_time' => '17:00',
                'end_time' => '20:00',
                'start_date' => "{$year}-03-10",
                'end_date' => "{$year}-09-10",
                'seat_limit' => 25,
                'current_seats' => 14,
                'is_active' => true,
            ],
        ];

        foreach ($batches as $batch) {
            Batch::updateOrCreate(
                ['batch_code' => $batch['batch_code']],
                $batch
            );
        }

        $this->command->info('Batches seeded successfully!');
    }
}