<?php

namespace Database\Seeders;

use App\Models\Subject;
use App\Models\Course;
use Illuminate\Database\Seeder;

class SubjectsSeeder extends Seeder
{
    public function run(): void
    {
        $subjects = [
            // HSC Science subjects
            ['course_id' => 1, 'name' => 'Physics', 'subject_code' => 'PHY-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 1, 'name' => 'Chemistry', 'subject_code' => 'CHEM-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 1, 'name' => 'Mathematics', 'subject_code' => 'MATH-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 1, 'name' => 'Biology', 'subject_code' => 'BIO-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 1, 'name' => 'English', 'subject_code' => 'ENG-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            ['course_id' => 1, 'name' => 'Bangla', 'subject_code' => 'BNG-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            
            // HSC Science English
            ['course_id' => 2, 'name' => 'Physics', 'subject_code' => 'PHY-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 2, 'name' => 'Chemistry', 'subject_code' => 'CHEM-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 2, 'name' => 'Mathematics', 'subject_code' => 'MATH-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 2, 'name' => 'Biology', 'subject_code' => 'BIO-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            
            // HSC Business
            ['course_id' => 3, 'name' => 'Accounting', 'subject_code' => 'ACC-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 3, 'name' => 'Business Organization', 'subject_code' => 'BO-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 3, 'name' => 'Economics', 'subject_code' => 'ECO-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 3, 'name' => 'Finance', 'subject_code' => 'FIN-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 3, 'name' => 'English', 'subject_code' => 'ENG-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            ['course_id' => 3, 'name' => 'Bangla', 'subject_code' => 'BNG-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            
            // HSC Humanities
            ['course_id' => 4, 'name' => 'History', 'subject_code' => 'HIS-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 4, 'name' => 'Sociology', 'subject_code' => 'SOC-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 4, 'name' => 'Psychology', 'subject_code' => 'PSY-101', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 4, 'name' => 'Economics', 'subject_code' => 'ECO-102', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            
            // SSC Science
            ['course_id' => 5, 'name' => 'Physics', 'subject_code' => 'PHY-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 5, 'name' => 'Chemistry', 'subject_code' => 'CHEM-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 5, 'name' => 'Mathematics', 'subject_code' => 'MATH-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 5, 'name' => 'Biology', 'subject_code' => 'BIO-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 4],
            ['course_id' => 5, 'name' => 'English', 'subject_code' => 'ENG-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            ['course_id' => 5, 'name' => 'Bangla', 'subject_code' => 'BNG-201', 'full_mark' => 100, 'pass_mark' => 33, 'credit_hour' => 2],
            
            // Engineering Admission
            ['course_id' => 8, 'name' => 'Physics (Eng)', 'subject_code' => 'PHY-ENG', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 8, 'name' => 'Chemistry (Eng)', 'subject_code' => 'CHEM-ENG', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 8, 'name' => 'Mathematics (Eng)', 'subject_code' => 'MATH-ENG', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 8, 'name' => 'English', 'subject_code' => 'ENG-ADM', 'full_mark' => 50, 'pass_mark' => 20, 'credit_hour' => 0],
            
            // Medical Admission
            ['course_id' => 9, 'name' => 'Physics', 'subject_code' => 'PHY-MED', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 9, 'name' => 'Chemistry', 'subject_code' => 'CHEM-MED', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 9, 'name' => 'Biology', 'subject_code' => 'BIO-MED', 'full_mark' => 100, 'pass_mark' => 40, 'credit_hour' => 0],
            ['course_id' => 9, 'name' => 'English', 'subject_code' => 'ENG-MED', 'full_mark' => 50, 'pass_mark' => 20, 'credit_hour' => 0],
            
            // BCS
            ['course_id' => 11, 'name' => 'Bangla', 'subject_code' => 'BNG-BCS', 'full_mark' => 25, 'pass_mark' => 10, 'credit_hour' => 0],
            ['course_id' => 11, 'name' => 'English', 'subject_code' => 'ENG-BCS', 'full_mark' => 25, 'pass_mark' => 10, 'credit_hour' => 0],
            ['course_id' => 11, 'name' => 'General Knowledge', 'subject_code' => 'GK-BCS', 'full_mark' => 25, 'pass_mark' => 10, 'credit_hour' => 0],
            ['course_id' => 11, 'name' => 'Math', 'subject_code' => 'MATH-BCS', 'full_mark' => 25, 'pass_mark' => 10, 'credit_hour' => 0],
            
            // IELTS
            ['course_id' => 14, 'name' => 'Reading', 'subject_code' => 'READ-IELTS', 'full_mark' => 9, 'pass_mark' => 5, 'credit_hour' => 0],
            ['course_id' => 14, 'name' => 'Writing', 'subject_code' => 'WRITE-IELTS', 'full_mark' => 9, 'pass_mark' => 5, 'credit_hour' => 0],
            ['course_id' => 14, 'name' => 'Listening', 'subject_code' => 'LIST-IELTS', 'full_mark' => 9, 'pass_mark' => 5, 'credit_hour' => 0],
            ['course_id' => 14, 'name' => 'Speaking', 'subject_code' => 'SPEAK-IELTS', 'full_mark' => 9, 'pass_mark' => 5, 'credit_hour' => 0],
            
            // English Language
            ['course_id' => 13, 'name' => 'Grammar', 'subject_code' => 'GRAM-ENG', 'full_mark' => 100, 'pass_mark' => 50, 'credit_hour' => 3],
            ['course_id' => 13, 'name' => 'Vocabulary', 'subject_code' => 'VOCAB-ENG', 'full_mark' => 100, 'pass_mark' => 50, 'credit_hour' => 2],
            ['course_id' => 13, 'name' => 'Speaking', 'subject_code' => 'SPEAK-ENG', 'full_mark' => 100, 'pass_mark' => 50, 'credit_hour' => 2],
            ['course_id' => 13, 'name' => 'Writing', 'subject_code' => 'WRITE-ENG', 'full_mark' => 100, 'pass_mark' => 50, 'credit_hour' => 2],
        ];

        foreach ($subjects as $subject) {
            Subject::updateOrCreate(
                ['course_id' => $subject['course_id'], 'name' => $subject['name']],
                $subject
            );
        }

        $this->command->info('Subjects seeded successfully!');
    }
}