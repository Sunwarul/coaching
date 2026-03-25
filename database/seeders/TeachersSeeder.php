<?php

namespace Database\Seeders;

use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class TeachersSeeder extends Seeder
{
    public function run(): void
    {
        $teachers = [
            [
                'name' => 'Dr. Md. Abdul Karim',
                'email' => 'karim@brightfuture.edu.bd',
                'phone' => '01712345601',
                'date_of_birth' => '1980-05-15',
                'gender' => 'Male',
                'blood_group' => 'A+',
                'religion' => 'Islam',
                'institution' => 'University of Dhaka',
                'qualification' => 'M.Sc. in Mathematics, PhD',
                'address' => 'House #15, Block-A, Bashundhara R/A, Dhaka',
                'role' => 'Teacher',
                'salary' => 45000,
                'joining_date' => '2020-01-15',
                'is_active' => true,
            ],
            [
                'name' => 'Ms. Fatema Akter',
                'email' => 'fatema@brightfuture.edu.bd',
                'phone' => '01712345602',
                'date_of_birth' => '1985-08-22',
                'gender' => 'Female',
                'blood_group' => 'O+',
                'religion' => 'Islam',
                'institution' => 'Bangla College, University of Dhaka',
                'qualification' => 'M.Sc. in Physics',
                'address' => 'Flat #3B, Rose Manor, Mirpur Road, Dhaka',
                'role' => 'Teacher',
                'salary' => 40000,
                'joining_date' => '2020-03-01',
                'is_active' => true,
            ],
            [
                'name' => 'Mr. Mohammad Ali',
                'email' => 'ali@brightfuture.edu.bd',
                'phone' => '01712345603',
                'date_of_birth' => '1982-11-10',
                'gender' => 'Male',
                'blood_group' => 'B+',
                'religion' => 'Islam',
                'institution' => 'Jahangirnagar University',
                'qualification' => 'M.Sc. in Chemistry',
                'address' => 'House #42, Sector #11, Uttara, Dhaka',
                'role' => 'Teacher',
                'salary' => 40000,
                'joining_date' => '2020-06-15',
                'is_active' => true,
            ],
            [
                'name' => 'Ms. Runa Laila',
                'email' => 'runa@brightfuture.edu.bd',
                'phone' => '01712345604',
                'date_of_birth' => '1988-03-25',
                'gender' => 'Female',
                'blood_group' => 'AB+',
                'religion' => 'Islam',
                'institution' => 'University of Chittagong',
                'qualification' => 'M.Sc. in Biology',
                'address' => 'Flat #5C, Green View Apartment, Dhanmondi, Dhaka',
                'role' => 'Teacher',
                'salary' => 38000,
                'joining_date' => '2021-01-10',
                'is_active' => true,
            ],
            [
                'name' => 'Mr. Kazi Shahidul Islam',
                'email' => 'shahidul@brightfuture.edu.bd',
                'phone' => '01712345605',
                'date_of_birth' => '1978-07-18',
                'gender' => 'Male',
                'blood_group' => 'A-',
                'religion' => 'Islam',
                'institution' => 'Bangladesh University of Engineering & Technology',
                'qualification' => 'M.Sc. in English Literature',
                'address' => 'House #8, Road #12, Dhanmondi, Dhaka',
                'role' => 'Teacher',
                'salary' => 42000,
                'joining_date' => '2019-09-01',
                'is_active' => true,
            ],
            [
                'name' => 'Ms. Shirin Akhter',
                'email' => 'shirin@brightfuture.edu.bd',
                'phone' => '01712345606',
                'date_of_birth' => '1990-12-05',
                'gender' => 'Female',
                'blood_group' => 'O-',
                'religion' => 'Islam',
                'institution' => 'East West University',
                'qualification' => 'M.Sc. in Chemistry',
                'address' => 'Flat #2A, Lucky Center, Banani, Dhaka',
                'role' => 'Teacher',
                'salary' => 35000,
                'joining_date' => '2022-02-20',
                'is_active' => true,
            ],
            [
                'name' => 'Mr. AHMad Hassan',
                'email' => 'hassan@brightfuture.edu.bd',
                'phone' => '01712345607',
                'date_of_birth' => '1983-04-12',
                'gender' => 'Male',
                'blood_group' => 'B-',
                'religion' => 'Islam',
                'institution' => 'Shahid Suhrawardy Medical College',
                'qualification' => 'M.B.B.S, M.Sc.',
                'address' => 'House #25, Gulshan Avenue, Dhaka',
                'role' => 'Teacher',
                'salary' => 50000,
                'joining_date' => '2021-05-01',
                'is_active' => true,
            ],
            [
                'name' => 'Mrs. Nazma Begum',
                'email' => 'nazma@brightfuture.edu.bd',
                'phone' => '01712345608',
                'date_of_birth' => '1975-09-30',
                'gender' => 'Female',
                'blood_group' => 'A+',
                'religion' => 'Islam',
                'institution' => 'Government Madaripur College',
                'qualification' => 'M.Com, B.Ed',
                'address' => 'House #55, South Bariarpur, Dhaka',
                'role' => 'Staff',
                'salary' => 35000,
                'joining_date' => '2019-01-05',
                'is_active' => true,
            ],
        ];

        foreach ($teachers as $teacherData) {
            $teacher = Teacher::updateOrCreate(
                ['email' => $teacherData['email']],
                $teacherData
            );

            // Create associated user
            User::updateOrCreate(
                ['email' => $teacherData['email']],
                [
                    'name' => $teacherData['name'],
                    'password' => Hash::make('password123'),
                    'teacher_id' => $teacher->id,
                    'role' => $teacherData['role'] === 'Staff' ? 'staff' : 'teacher',
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('Teachers seeded successfully!');
    }
}