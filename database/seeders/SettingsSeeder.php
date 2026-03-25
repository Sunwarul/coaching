<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'institute_name' => 'Bright Future Coaching Center',
            'institute_address' => 'House #42, Road #5, Dhanmondi, Dhaka-1205',
            'institute_phone' => '+8802-9123456, +8801712345678',
            'institute_email' => 'info@brightfuture.edu.bd',
            'institute_website' => 'www.brightfuture.edu.bd',
            'institute_logo' => null,
            'current_year' => Carbon::now()->year,
            'default_fee' => 2500,
            'admission_fee' => 500,
            'default_seat_limit' => 30,
            'currency_symbol' => '৳',
            'default_payment_method' => 'cash',
            'sms_notification' => true,
            'auto_absent' => true,
            'grace_time' => 15,
            'attendance_sms' => true,
            'invoice_prefix' => 'BFC',
            'student_id_prefix' => 'BFC',
        ];

        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'section' => 'general']
            );
        }

        $this->command->info('Settings seeded successfully!');
    }
}