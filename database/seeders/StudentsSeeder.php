<?php

namespace Database\Seeders;

use App\Models\Student;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class StudentsSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding students...');
        
        // Bangladeshi first names
        $maleNames = [
            'Md. Rahman', 'Md. Hasan', 'Md. Ali', 'Md. Karim', 'Md. Islam', 
            'Md. Hussein', 'Md. Ahmed', 'Md. Omar', 'Md. Faruk', 'Md. Jalal',
            'Anisur Rahman', 'Ashraful Islam', 'Ariful Islam', 'Azizul Islam',
            'Emon Islam', 'Firoj Islam', 'Habibullah', 'Jahid Hasan', 'Khalid Hasan',
            'Mahfuz Ahmed', 'Mehedi Hasan', 'Moniruzzaman', 'Nayeem Islam', 'Nazmul Hasan',
            'Prince Ahmed', 'Rakibul Islam', 'Riad Islam', 'Sabbir Ahmed', 'Sakib Al Hasan',
            'Sanjid Islam', 'Shakib Hasan', 'Shanto Islam', 'Suhel Ahmed', 'Tanvir Ahmed',
            'Tariq Islam', 'Wasim Akram', 'Yusuf Ali', 'Zahid Hasan', 'Ziaur Rahman'
        ];
        
        $femaleNames = [
            'Fatema Akter', 'Ayesha Akter', 'Mahbuba Akter', 'Nusrat Jahan', 'Runa Akter',
            'Mithila Akter', 'Sanjida Akter', 'Rashida Akter', 'Farjana Akter', 'Khadiza Akter',
            'Anjumanara', 'Badrunnesa', 'Habiba Akter', 'Ishrat Jahan', 'Jannatul Ferdous',
            'Kashmiri Akter', 'Lubna Akter', 'Marium Akter', 'Nargis Akter', 'Popy Akter',
            'Rashida Begum', 'Shabana Akter', 'Shahanaj Akter', 'Shirin Akter', 'Tahmina Akter',
            'Zannat Akter', 'Zubaida Akter', 'Sadia Akter', 'Riya Akter', 'Mim Akter',
            'Dipa Akter', 'Moni Akter', 'Lata Akter', 'Keya Akter', 'Mithila'
        ];
        
        $institutions = [
            ' Dhaka College', 'Notre Dame College', 'College', 'Milestone College',
            'Adamjee College', 'Motijheel Government College', 'Bir Sreshtho Munshi Nurur Rahman College',
            'Government Science College', 'Dhaka Imperial College', 'Viqarunnisa Noon College',
            'Mirpur Government College', 'Bangla College', ' Eden College',
            'Kabi Nazrul Government College', 'Shahid Syed Nazrul Islam College'
        ];
        
        $areas = [
            'Dhanmondi, Dhaka', 'Mirpur, Dhaka', 'Uttara, Dhaka', 'Gulshan, Dhaka',
            'Banani, Dhaka', 'Baridhara, Dhaka', 'Bashundhara, Dhaka', 'Niketon, Dhaka',
            'Ramna, Dhaka', 'Lalbagh, Dhaka', 'Paltan, Dhaka', 'Motijheel, Dhaka',
            'Shahbagh, Dhaka', 'Kawran Bazar, Dhaka', 'Jatrabari, Dhaka', 'Keraniganj, Dhaka',
            'Savar, Dhaka', 'Gazipur', 'Narayanganj', 'Tangail', 'Mymensingh'
        ];
        
        $now = Carbon::now();
        $currentMonth = $now->month;
        $currentYear = $now->year;
        
        // Generate 150 students
        for ($i = 1; $i <= 150; $i++) {
            $isMale = rand(0, 1) === 1;
            $name = $isMale 
                ? $maleNames[array_rand($maleNames)] 
                : $femaleNames[array_rand($femaleNames)];
            
            $phone = '01' . rand(300, 999) . rand(100000, 999999);
            $guardianPhone = '01' . rand(300, 999) . rand(100000, 999999);
            
            $student = Student::create([
                'student_id' => Student::generateStudentId(),
                'name' => $name,
                'phone' => $phone,
                'email' => strtolower(str_replace(' ', '.', $name)) . rand(1, 99) . '@gmail.com',
                'date_of_birth' => Carbon::createFromDate(rand(2000, 2008), rand(1, 12), rand(1, 28))->format('Y-m-d'),
                'blood_group' => array_rand(['A+' => 1, 'A-' => 1, 'B+' => 1, 'B-' => 1, 'O+' => 1, 'O-' => 1, 'AB+' => 1, 'AB-' => 1]),
                'gender' => $isMale ? 'Male' : 'Female',
                'religion' => rand(0, 10) > 1 ? 'Islam' : 'Hindu',
                'institution' => $institutions[array_rand($institutions)],
                'guardian_name' => ($isMale ? 'Mr. ' : 'Md. ') . $name . "'s Father",
                'guardian_phone' => $guardianPhone,
                'guardian_relation' => 'Father',
                'address' => 'House # ' . rand(1, 99) . ', ' . $areas[array_rand($areas)],
                'status' => 'active',
            ]);
            
            $this->command->info("Created student: {$student->name} ({$student->student_id})");
        }
        
        // Add some inactive/graduated students
        for ($i = 1; $i <= 10; $i++) {
            $isMale = rand(0, 1) === 1;
            $name = $isMale 
                ? $maleNames[array_rand($maleNames)] 
                : $femaleNames[array_rand($femaleNames)];
            
            $phone = '01' . rand(300, 999) . rand(100000, 999999);
            
            Student::create([
                'student_id' => Student::generateStudentId(),
                'name' => $name,
                'phone' => $phone,
                'email' => strtolower(str_replace(' ', '.', $name)) . rand(100, 999) . '@gmail.com',
                'date_of_birth' => Carbon::createFromDate(1998, rand(1, 12), rand(1, 28))->format('Y-m-d'),
                'blood_group' => array_rand(['A+' => 1, 'B+' => 1, 'O+' => 1, 'AB+' => 1]),
                'gender' => $isMale ? 'Male' : 'Female',
                'religion' => 'Islam',
                'institution' => 'Graduated',
                'guardian_name' => ($isMale ? 'Mr. ' : 'Md. ') . $name . "'s Father",
                'guardian_phone' => '01' . rand(300, 999) . rand(100000, 999999),
                'guardian_relation' => 'Father',
                'address' => $areas[array_rand($areas)],
                'status' => 'graduated',
            ]);
        }
        
        $this->command->info('Students seeded successfully!');
    }
}