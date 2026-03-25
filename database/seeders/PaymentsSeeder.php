<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\Enrollment;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class PaymentsSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding payments...');
        
        $enrollments = Enrollment::where('status', 'active')->with('student', 'batch')->get();
        $teachers = Teacher::where('is_active', true)->get();
        $now = Carbon::now();
        $currentMonth = $now->month;
        $currentYear = $now->year;
        
        $months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
        
        $paymentMethods = ['cash', 'bkash', 'nagad', 'rocket', 'bank'];
        
        foreach ($enrollments as $enrollment) {
            $student = $enrollment->student;
            $batch = $enrollment->batch;
            $monthlyFee = $enrollment->monthly_fee;
            
            // Determine how many months to pay for
            $enrollmentDate = Carbon::parse($enrollment->enrollment_date);
            $monthsSinceEnrollment = $enrollmentDate->diffInMonths($now) + 1;
            $monthsToPay = min($monthsSinceEnrollment, 6); // Max 6 months back
            
            $paidMonths = 0;
            
            for ($i = 0; $i < $monthsToPay; $i++) {
                $paymentMonthIndex = ($enrollmentDate->month - 1) + $i;
                if ($paymentMonthIndex >= 12) $paymentMonthIndex -= 12;
                
                // Randomly decide if payment was made (80% chance for older months)
                $shouldPay = ($i == $monthsToPay - 1) ? (rand(0, 10) < 7) : (rand(0, 10) < 8);
                
                if ($shouldPay) {
                    $paymentDate = $enrollmentDate->copy()->addMonths($i);
                    
                    // Some payments are partial
                    $hasDiscount = $enrollment->discount > 0;
                    $discount = $hasDiscount && rand(0, 1) ? $enrollment->discount : 0;
                    $paidAmount = $monthlyFee - $discount;
                    
                    // Sometimes pay partial
                    if (rand(0, 10) < 2) {
                        $paidAmount = round($paidAmount * (rand(70, 95) / 100));
                    }
                    
                    Payment::create([
                        'student_id' => $student->id,
                        'enrollment_id' => $enrollment->id,
                        'payment_month' => $months[$paymentMonthIndex],
                        'payment_year' => $paymentDate->year,
                        'amount' => $monthlyFee,
                        'discount' => $discount,
                        'due_amount' => $monthlyFee - $discount - $paidAmount,
                        'paid_amount' => $paidAmount,
                        'payment_method' => $paymentMethods[array_rand($paymentMethods)],
                        'transaction_id' => rand(0, 1) ? 'TXN' . rand(100000, 999999) : null,
                        'payment_date' => $paymentDate->format('Y-m-d'),
                        'status' => 'completed',
                        'received_by' => $teachers->random()->id,
                        'notes' => rand(0, 10) < 2 ? 'Monthly fee payment' : null,
                    ]);
                    
                    $paidMonths++;
                }
            }
            
            if ($paidMonths > 0) {
                $this->command->info("Created {$paidMonths} payments for {$student->name}");
            }
        }
        
        // Add today's payments (current month)
        $todayPaymentsCount = rand(3, 8);
        $todayEnrollments = $enrollments->random(min($todayPaymentsCount, $enrollments->count()));
        
        foreach ($todayEnrollments as $enrollment) {
            $student = $enrollment->student;
            $monthlyFee = $enrollment->monthly_fee;
            $hasDiscount = $enrollment->discount > 0;
            
            Payment::create([
                'student_id' => $student->id,
                'enrollment_id' => $enrollment->id,
                'payment_month' => $months[$currentMonth - 1],
                'payment_year' => $currentYear,
                'amount' => $monthlyFee,
                'discount' => $hasDiscount ? $enrollment->discount : 0,
                'due_amount' => 0,
                'paid_amount' => $monthlyFee - ($hasDiscount ? $enrollment->discount : 0),
                'payment_method' => $paymentMethods[array_rand($paymentMethods)],
                'transaction_id' => rand(0, 1) ? 'TXN' . rand(100000, 999999) : null,
                'payment_date' => $now->format('Y-m-d'),
                'status' => 'completed',
                'received_by' => $teachers->random()->id,
                'notes' => 'Current month payment',
            ]);
        }
        
        $this->command->info('Payments seeded successfully!');
    }
}