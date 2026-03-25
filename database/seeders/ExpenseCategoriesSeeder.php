<?php

namespace Database\Seeders;

use App\Models\ExpenseCategory;
use Illuminate\Database\Seeder;

class ExpenseCategoriesSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Rent', 'description' => 'Monthly office rent', 'is_active' => true],
            ['name' => 'Electricity', 'description' => 'Electricity bill', 'is_active' => true],
            ['name' => 'Internet', 'description' => 'Internet/WiFi bill', 'is_active' => true],
            ['name' => 'Salary', 'description' => 'Teacher and staff salaries', 'is_active' => true],
            ['name' => 'Stationery', 'description' => 'Pens, papers, notebooks', 'is_active' => true],
            ['name' => 'Marketing', 'description' => 'Advertising and promotions', 'is_active' => true],
            ['name' => 'Maintenance', 'description' => 'Equipment and furniture repair', 'is_active' => true],
            ['name' => 'Utilities', 'description' => 'Water and gas bills', 'is_active' => true],
            ['name' => 'Transport', 'description' => 'Transportation costs', 'is_active' => true],
            ['name' => 'Exam Expenses', 'description' => 'Question papers, supervision', 'is_active' => true],
            ['name' => 'Events', 'description' => 'Programs and celebrations', 'is_active' => true],
            ['name' => 'Miscellaneous', 'description' => 'Other expenses', 'is_active' => true],
        ];

        foreach ($categories as $category) {
            ExpenseCategory::updateOrCreate(
                ['name' => $category['name']],
                $category
            );
        }

        $this->command->info('Expense categories seeded successfully!');
    }
}