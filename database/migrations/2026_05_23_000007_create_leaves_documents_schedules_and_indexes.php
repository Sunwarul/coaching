<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Schema::create('teacher_leaves', function (Blueprint $table) {
        //     $table->id();
        //     $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
        //     $table->date('from_date');
        //     $table->date('to_date');
        //     $table->string('reason', 500)->nullable();
        //     $table->string('status', 20)->default('pending');
        //     $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
        //     $table->timestamp('approved_at')->nullable();
        //     $table->timestamps();
        //     $table->index(['teacher_id', 'from_date']);
        // });

        // Schema::create('student_documents', function (Blueprint $table) {
        //     $table->id();
        //     $table->foreignId('student_id')->constrained()->onDelete('cascade');
        //     $table->string('title');
        //     $table->string('category', 30);
        //     $table->string('file_path');
        //     $table->string('file_type', 50)->nullable();
        //     $table->bigInteger('file_size')->nullable();
        //     $table->date('expiry_date')->nullable();
        //     $table->timestamps();
        //     $table->index('student_id');
        //     $table->index('category');
        // });

        // Schema::create('schedules', function (Blueprint $table) {
        //     $table->id();
        //     $table->foreignId('batch_id')->constrained()->onDelete('cascade');
        //     $table->foreignId('subject_id')->constrained()->onDelete('cascade');
        //     $table->foreignId('teacher_id')->nullable()->constrained('teachers')->onDelete('set null');
        //     $table->string('day', 20);
        //     $table->time('start_time');
        //     $table->time('end_time');
        //     $table->string('room', 50)->nullable();
        //     $table->timestamps();
        //     $table->index(['batch_id', 'day']);
        //     $table->unique(['batch_id', 'day', 'start_time']);
        // });

        Schema::table('attendances', function (Blueprint $table) {
            if (!Schema::hasIndex('attendances', ['student_id', 'date'])) {
                $table->index(['student_id', 'date']);
            }
            if (!Schema::hasIndex('attendances', ['batch_id', 'date'])) {
                $table->index(['batch_id', 'date']);
            }
        });

        Schema::table('payments', function (Blueprint $table) {
            if (!Schema::hasIndex('payments', ['student_id', 'payment_date'])) {
                $table->index(['student_id', 'payment_date']);
            }
            if (!Schema::hasIndex('payments', 'status')) {
                $table->index('status');
            }
        });

        Schema::table('enrollments', function (Blueprint $table) {
            if (!Schema::hasIndex('enrollments', ['student_id', 'batch_id'])) {
                $table->unique(['student_id', 'batch_id']);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_leaves');
        Schema::dropIfExists('student_documents');
        Schema::dropIfExists('schedules');
    }
};