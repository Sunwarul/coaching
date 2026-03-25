<?php

namespace Database\Seeders;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ExpensesSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding expenses...');
        
        $categories = ExpenseCategory::where('is_active', true)->get();
        $teachers = Teacher::where('is_active', true)->get();
        $now = Carbon::now();
        $currentMonth = $now->month;
        $currentYear = $now->year;
        
        $expenses = [
            // Monthly recurring expenses
            [
                'title' => 'March 2025 Office Rent',
                'category' => 'Rent',
                'amount' => 45000,
                'month_offset' => 0,
                'payment_method' => 'bank',
                'description' => 'Monthly rent for Dhanmondi branch',
            ],
            [
                'title' => 'February 2025 Office Rent',
                'category' => 'Rent',
                'amount' => 45000,
                'month_offset' => 1,
                'payment_method' => 'bank',
                'description' => 'Monthly rent for Dhanmondi branch',
            ],
            [
                'title' => 'January 2025 Office Rent',
                'category' => 'Rent',
                'amount' => 45000,
                'month_offset' => 2,
                'payment_method' => 'bank',
                'description' => 'Monthly rent for Dhanmondi branch',
            ],
            // Electricity
            [
                'title' => 'Electricity Bill - March 2025',
                'category' => 'Electricity',
                'amount' => 12500,
                'month_offset' => 0,
                'payment_method' => 'bkash',
                'description' => 'Monthly electricity bill',
            ],
            [
                'title' => 'Electricity Bill - February 2025',
                'category' => 'Electricity',
                'amount' => 11800,
                'month_offset' => 1,
                'payment_method' => 'bkash',
                'description' => 'Monthly electricity bill',
            ],
            // Internet
            [
                'title' => 'Internet Bill - March 2025',
                'category' => 'Internet',
                'amount' => 2500,
                'month_offset' => 0,
                'payment_method' => 'bkash',
                'description' => 'Fiber optic internet connection',
            ],
            // Salary expenses
            [
                'title' => 'March 2025 Teacher Salary',
                'category' => 'Salary',
                'amount' => 280000,
                'month_offset' => 0,
                'payment_method' => 'bank',
                'description' => 'Monthly salary for all teachers',
            ],
            [
                'title' => 'February 2025 Teacher Salary',
                'category' => 'Salary',
                'amount' => 280000,
                'month_offset' => 1,
                'payment_method' => 'bank',
                'description' => 'Monthly salary for all teachers',
            ],
            [
                'title' => 'January 2025 Teacher Salary',
                'category' => 'Salary',
                'amount' => 275000,
                'month_offset' => 2,
                'payment_method' => 'bank',
                'description' => 'Monthly salary for all teachers',
            ],
            // Stationery
            [
                'title' => 'Stationery Purchase - March',
                'category' => 'Stationery',
                'amount' => 8500,
                'month_offset' => 0,
                'payment_method' => 'cash',
                'description' => 'Pens, papers, whiteboards, markers',
            ],
            [
                'title' => 'Print Materials',
                'category' => 'Stationery',
                'amount' => 15000,
                'month_offset' => 0,
                'payment_method' => 'cash',
                'description' => 'Question papers, worksheets printing',
            ],
            // Maintenance
            [
                'title' => 'AC Servicing',
                'category' => 'Maintenance',
                'amount' => 6000,
                'month_offset' => 1,
                'payment_method' => 'cash',
                'description' => 'Air conditioner cleaning and servicing',
            ],
            [
                'title' => 'Furniture Repair',
                'category' => 'Maintenance',
                'amount' => 3500,
                'month_offset' => 2,
                'payment_method' => 'cash',
                'description' => 'Desk and chair repairs',
            ],
            // Marketing
            [
                'title' => 'Facebook Ads - March',
                'category' => 'Marketing',
                'amount' => 8000,
                'month_offset' => 0,
                'payment_method' => 'bkash',
                'description' => 'Online advertising campaign',
            ],
            [
                'title' => 'Flyer Printing',
                'category' => 'Marketing',
                'amount' => 12000,
                'month_offset' => 1,
                'payment_method' => 'cash',
                'description' => 'Promotional materials',
            ],
            // Utilities
            [
                'title' => 'Water Bill - March 2025',
                'category' => 'Utilities',
                'amount' => 2500,
                'month_offset' => 0,
                'payment_method' => 'cash',
                'description' => 'Monthly water connection',
            ],
            // Events
            [
                'title' => 'Annual Picnic Expenses',
                'category' => 'Events',
                'amount' => 45000,
                'month_offset' => 2,
                'payment_method' => 'bank',
                'description' => 'Annual student picnic 2025',
            ],
            // Exam expenses
            [
                'title' => 'Monthly Exam Question Papers',
                'category' => 'Exam Expenses',
                'amount' => 5000,
                'month_offset' => 0,
                'payment_method' => 'cash',
                'description' => 'Printing monthly test papers',
            ],
            [
                'title' => 'Exam Supervision Allowance',
                'category' => 'Exam Expenses',
                'amount' => 8000,
                'month_offset' => 1,
                'payment_method' => 'cash',
                'description' => 'Teacher supervision for midterm exams',
            ],
        ];
        
        foreach ($expenses as $expense) {
            $category = $categories->where('name', $expense['category'])->first();
            $expenseDate = $now->copy()->subMonths($expense['month_offset']);
            
            Expense::create([
                'title' => $expense['title'],
                'expense_category_id' => $category?->id,
                'amount' => $expense['amount'],
                'expense_date' => $expenseDate->format('Y-m-d'),
                'payment_method' => $expense['payment_method'],
                'transaction_id' => $expense['payment_method'] !== 'cash' ? 'EXP' . rand(100000, 999999) : null,
                'description' => $expense['description'],
                'created_by' => $teachers->random()->id,
            ]);
        }
        
        // Add some today's expenses
        $todayExpenses = [
            ['title' => 'Cleaning Supplies', 'category' => 'Maintenance', 'amount' => 1500, 'description' => 'Floor cleaner, disinfectants'],
            ['title' => 'Internet Top-up', 'category' => 'Internet', 'amount' => 2500, 'description' => 'Monthly internet bill'],
        ];
        
        foreach ($todayExpenses as $expense) {
            $category = $categories->where('name', $expense['category'])->first();
            
            Expense::create([
                'title' => $expense['title'],
                'expense_category_id' => $category?->id,
                'amount' => $expense['amount'],
                'expense_date' => $now->format('Y-m-d'),
                'payment_method' => 'cash',
                'description' => $expense['description'],
                'created_by' => $teachers->random()->id,
            ]);
        }
        
        $this->command->info('Expenses seeded successfully!');
    }
}