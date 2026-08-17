<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('guardian_email')->nullable()->after('guardian_relation');
            $table->string('guardian_photo')->nullable()->after('guardian_email');
        });

        Schema::create('guardian_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('phone');
            $table->string('email')->nullable();
            $table->string('relation');
            $table->boolean('is_emergency')->default(false);
            $table->timestamps();
        });

        Schema::table('students', function (Blueprint $table) {
            $table->index('gender');
            $table->index('blood_group');
            $table->index('institution');
            $table->index('status');
            $table->index(['gender', 'blood_group', 'institution']);
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropIndex(['gender']);
            $table->dropIndex(['blood_group']);
            $table->dropIndex(['institution']);
            $table->dropIndex(['status']);
            $table->dropIndex(['gender', 'blood_group', 'institution']);
            $table->dropColumn(['guardian_email', 'guardian_photo']);
        });
        Schema::dropIfExists('guardian_contacts');
    }
};