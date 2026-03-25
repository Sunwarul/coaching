<?php

namespace Database\Seeders;

use App\Models\Exam;
use App\Models\Batch;
use App\Models\Enrollment;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ExamsSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding exams...');
        
        $batches = Batch::where('is_active', true)->take(6)->get();
        $now = Carbon::now();
        
        $examTypes = ['weekly', 'monthly', 'model_test', 'quiz'];
        
        foreach ($batches as $batch) {
            // Create 2-3 exams per batch
            $examCount = rand(2, 3);
            
            for ($i = 0; $i < $examCount; $i++) {
                $examType = $examTypes[array_rand($examTypes)];
                $examDate = $now->copy()->subDays(rand(7, 30));
                
                Exam::updateOrCreate(
                    [
                        'batch_id' => $batch->id,
                        'exam_date' => $examDate->format('Y-m-d'),
                        'type' => $examType,
                    ],
                    [
                        'title' => $this->generateExamTitle($batch, $examType, $examDate),
                        'start_time' => '09:00',
                        'end_time' => '11:00',
                        'total_mark' => $examType === 'quiz' ? 30 : 100,
                        'description' => $this->generateDescription($examType),
                        'is_active' => true,
                    ]
                );
            }
        }
        
        // Create a few upcoming exams
        $upcomingExams = [
            [
                'batch' => $batches->first(),
                'title' => 'Monthly Test - March 2025',
                'type' => 'monthly',
                'date' => $now->copy()->addDays(7),
                'total_mark' => 100,
            ],
            [
                'batch' => $batches->skip(1)->first(),
                'title' => 'Model Test - Full Syllabus',
                'type' => 'model_test',
                'date' => $now->copy()->addDays(14),
                'total_mark' => 100,
            ],
        ];
        
        foreach ($upcomingExams as $exam) {
            if ($exam['batch']) {
                Exam::create([
                    'batch_id' => $exam['batch']->id,
                    'title' => $exam['title'],
                    'type' => $exam['type'],
                    'exam_date' => $exam['date']->format('Y-m-d'),
                    'start_time' => '09:00',
                    'end_time' => '12:00',
                    'total_mark' => $exam['total_mark'],
                    'description' => 'Full syllabus examination',
                    'is_active' => true,
                ]);
            }
        }
        
        $this->command->info('Exams seeded successfully!');
    }
    
    private function generateExamTitle($batch, $type, $date)
    {
        $monthName = $date->format('F');
        
        return match($type) {
            'weekly' => "Weekly Test - Week {$date->weekOfMonth}",
            'monthly' => "Monthly Test - {$monthName} 2025",
            'model_test' => "Model Test - Chapter 1-5",
            'quiz' => "Quick Quiz - {$batch->course->name}",
            default => "Test - {$date->format('Y-m-d')}",
        };
    }
    
    private function generateDescription($type)
    {
        return match($type) {
            'weekly' => 'Weekly class test covering recent topics',
            'monthly' => 'Monthly examination covering all chapters',
            'model_test' => 'Full syllabus model test for exam preparation',
            'quiz' => 'Quick quiz to test understanding',
            default => 'Examination',
        };
    }
}