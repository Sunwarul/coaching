<?php

namespace Database\Seeders;

use App\Models\Course;
use Illuminate\Database\Seeder;

class CoursesSeeder extends Seeder
{
    public function run(): void
    {
        $courses = [
            // HSC Science
            [
                'name' => 'HSC Science (Bangla Version)',
                'code' => 'HSC-SCIENCE-BN',
                'description' => 'Higher Secondary Certificate in Science group - Physics, Chemistry, Math, Biology',
                'level' => 'HSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            [
                'name' => 'HSC Science (English Version)',
                'code' => 'HSC-SCIENCE-EN',
                'description' => 'Higher Secondary Certificate in Science group - Physics, Chemistry, Math, Biology (English Medium)',
                'level' => 'HSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            // HSC Business
            [
                'name' => 'HSC Business Studies',
                'code' => 'HSC-BUSINESS',
                'description' => 'Higher Secondary Certificate in Business group - Accounting, Business Org, Economics',
                'level' => 'HSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            // HSC Humanities
            [
                'name' => 'HSC Humanities',
                'code' => 'HSC-HUMANITIES',
                'description' => 'Higher Secondary Certificate in Humanities group - History, Sociology, Psychology',
                'level' => 'HSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            // SSC Science
            [
                'name' => 'SSC Science (Bangla Version)',
                'code' => 'SSC-SCIENCE-BN',
                'description' => 'Secondary School Certificate in Science group',
                'level' => 'SSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            [
                'name' => 'SSC Science (English Version)',
                'code' => 'SSC-SCIENCE-EN',
                'description' => 'Secondary School Certificate in Science group (English Medium)',
                'level' => 'SSC',
                'duration_months' => 24,
                'is_active' => true,
            ],
            // University Admission
            [
                'name' => 'Engineering Admission Test',
                'code' => 'ENG-ADM',
                'description' => 'Preparation for BUET and other engineering university admission tests',
                'level' => 'University',
                'duration_months' => 12,
                'is_active' => true,
            ],
            [
                'name' => 'Medical Admission Test',
                'code' => 'MED-ADM',
                'description' => 'Preparation for medical college admission tests (MBBS, Dental)',
                'level' => 'University',
                'duration_months' => 12,
                'is_active' => true,
            ],
            [
                'name' => 'General University Admission',
                'code' => 'UNI-ADM',
                'description' => 'Preparation for general university admission tests',
                'level' => 'University',
                'duration_months' => 6,
                'is_active' => true,
            ],
            // Job Preparation
            [
                'name' => 'BCS Preliminary',
                'code' => 'BCS-PRELIM',
                'description' => 'Bangladesh Civil Service preliminary examination preparation',
                'level' => 'Job',
                'duration_months' => 8,
                'is_active' => true,
            ],
            [
                'name' => 'Bank Job Preparation',
                'code' => 'BANK-JOB',
                'description' => 'Preparation for Bangladesh Bank and other commercial bank jobs',
                'level' => 'Job',
                'duration_months' => 6,
                'is_active' => true,
            ],
            [
                'name' => 'NGO Job Preparation',
                'code' => 'NGO-JOB',
                'description' => 'Preparation for NGO jobs in Bangladesh',
                'level' => 'Job',
                'duration_months' => 4,
                'is_active' => true,
            ],
            // Language
            [
                'name' => 'English Language Course',
                'code' => 'ENG-LANG',
                'description' => 'Comprehensive English language course (Speaking, Writing, Reading, Listening)',
                'level' => 'Language',
                'duration_months' => 6,
                'is_active' => true,
            ],
            [
                'name' => 'IELTS Preparation',
                'code' => 'IELTS',
                'description' => 'International English Language Testing System preparation',
                'level' => 'Language',
                'duration_months' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Spoken English',
                'code' => 'SPOKEN-ENG',
                'description' => 'Focus on spoken English and communication skills',
                'level' => 'Language',
                'duration_months' => 3,
                'is_active' => true,
            ],
        ];

        foreach ($courses as $course) {
            Course::updateOrCreate(
                ['code' => $course['code']],
                $course
            );
        }

        $this->command->info('Courses seeded successfully!');
    }
}