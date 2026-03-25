<?php

namespace Database\Seeders;

use App\Models\Mark;
use App\Models\Exam;
use App\Models\Enrollment;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class MarksSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding marks...');
        
        $exams = Exam::with('batch.course')->get();
        $teachers = Teacher::where('is_active', true)->get();
        
        foreach ($exams as $exam) {
            $enrollments = Enrollment::where('batch_id', $exam->batch_id)
                ->where('status', 'active')
                ->with('student')
                ->get();
            
            if ($enrollments->isEmpty()) continue;
            
            // Get subjects for this batch's course
            $subjects = Subject::where('course_id', $exam->batch->course_id)
                ->where('is_active', true)
                ->take(3)
                ->get();
            
            if ($subjects->isEmpty()) continue;
            
            foreach ($enrollments as $enrollment) {
                foreach ($subjects as $subject) {
                    $totalMark = $exam->total_mark ?? 100;
                    $passMark = $subject->pass_mark ?? ($totalMark * 0.33);
                    
                    // Generate marks with realistic distribution
                    // Most students score between 40-85%
                    $random = rand(0, 100);
                    
                    if ($random < 5) {
                        // Fail
                        $obtainedMark = rand(0, $passMark - 1);
                    } elseif ($random < 20) {
                        // Below average
                        $obtainedMark = rand($passMark, round($totalMark * 0.5));
                    } elseif ($random < 60) {
                        // Average
                        $obtainedMark = rand(round($totalMark * 0.5) + 1, round($totalMark * 0.7));
                    } elseif ($random < 85) {
                        // Good
                        $obtainedMark = rand(round($totalMark * 0.7) + 1, round($totalMark * 0.85));
                    } else {
                        // Excellent
                        $obtainedMark = rand(round($totalMark * 0.85) + 1, $totalMark);
                    }
                    
                    $grade = $this->calculateGrade($obtainedMark, $totalMark);
                    $gpa = $this->calculateGpa($obtainedMark, $totalMark);
                    
                    Mark::updateOrCreate(
                        [
                            'exam_id' => $exam->id,
                            'student_id' => $enrollment->student_id,
                            'subject_id' => $subject->id,
                        ],
                        [
                            'obtained_mark' => $obtainedMark,
                            'full_mark' => $totalMark,
                            'grade' => $grade,
                            'gpa' => $gpa,
                            'remarks' => $this->generateRemark($grade),
                            'entered_by' => $teachers->random()->id,
                        ]
                    );
                }
            }
            
            $this->command->info("Created marks for exam: {$exam->title}");
        }
        
        $this->command->info('Marks seeded successfully!');
    }
    
    private function calculateGrade($mark, $total)
    {
        $percentage = ($mark / $total) * 100;
        
        if ($percentage >= 90) return 'A+';
        if ($percentage >= 85) return 'A';
        if ($percentage >= 80) return 'A-';
        if ($percentage >= 75) return 'B+';
        if ($percentage >= 70) return 'B';
        if ($percentage >= 65) return 'B-';
        if ($percentage >= 60) return 'C+';
        if ($percentage >= 55) return 'C';
        if ($percentage >= 50) return 'C-';
        if ($percentage >= 40) return 'D';
        return 'F';
    }
    
    private function calculateGpa($mark, $total)
    {
        $percentage = ($mark / $total) * 100;
        
        if ($percentage >= 90) return 5.0;
        if ($percentage >= 85) return 4.5;
        if ($percentage >= 80) return 4.0;
        if ($percentage >= 75) return 3.5;
        if ($percentage >= 70) return 3.0;
        if ($percentage >= 65) return 2.5;
        if ($percentage >= 60) return 2.0;
        if ($percentage >= 55) return 1.5;
        if ($percentage >= 50) return 1.0;
        if ($percentage >= 40) return 0.5;
        return 0.0;
    }
    
    private function generateRemark($grade)
    {
        $remarks = [
            'A+' => ['Outstanding performance!', 'Excellent work!', 'Top performer!'],
            'A' => ['Great job!', 'Very good performance!', 'Keep it up!'],
            'A-' => ['Good work!', 'Nice performance!', 'Well done!'],
            'B+' => ['Good effort!', 'Satisfactory performance!', 'Keep trying!'],
            'B' => ['Average performance', 'Could be better', 'Needs improvement'],
            'B-' => ['Below average', 'Need more practice', 'Focus on studies'],
            'C' => ['Needs improvement', 'Work harder', 'Attend classes regularly'],
            'D' => ['Poor performance', 'Very weak', 'Extra coaching required'],
            'F' => ['Failed', 'Retake exam', 'Special attention needed'],
        ];
        
        $gradeRemarks = $remarks[$grade] ?? ['No remarks'];
        return $gradeRemarks[array_rand($gradeRemarks)];
    }
}