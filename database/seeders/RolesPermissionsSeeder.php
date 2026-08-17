<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolesPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'students' => [
                ['name' => 'View Students', 'slug' => 'view-students', 'description' => 'Can view student list and details'],
                ['name' => 'Create Students', 'slug' => 'create-students', 'description' => 'Can add new students'],
                ['name' => 'Edit Students', 'slug' => 'edit-students', 'description' => 'Can update student information'],
                ['name' => 'Delete Students', 'slug' => 'delete-students', 'description' => 'Can remove students'],
            ],
            'courses' => [
                ['name' => 'View Courses', 'slug' => 'view-courses', 'description' => 'Can view course list'],
                ['name' => 'Manage Courses', 'slug' => 'manage-courses', 'description' => 'Can create, edit, delete courses'],
            ],
            'batches' => [
                ['name' => 'View Batches', 'slug' => 'view-batches', 'description' => 'Can view batch list'],
                ['name' => 'Manage Batches', 'slug' => 'manage-batches', 'description' => 'Can create, edit, delete batches'],
            ],
            'teachers' => [
                ['name' => 'View Teachers', 'slug' => 'view-teachers', 'description' => 'Can view teacher list'],
                ['name' => 'Manage Teachers', 'slug' => 'manage-teachers', 'description' => 'Can create, edit, delete teachers'],
            ],
            'enrollments' => [
                ['name' => 'View Enrollments', 'slug' => 'view-enrollments', 'description' => 'Can view enrollment records'],
                ['name' => 'Manage Enrollments', 'slug' => 'manage-enrollments', 'description' => 'Can create, update, cancel enrollments'],
            ],
            'attendance' => [
                ['name' => 'Take Attendance', 'slug' => 'take-attendance', 'description' => 'Can mark student attendance'],
                ['name' => 'View Attendance', 'slug' => 'view-attendance', 'description' => 'Can view attendance reports'],
            ],
            'payments' => [
                ['name' => 'View Payments', 'slug' => 'view-payments', 'description' => 'Can view payment records'],
                ['name' => 'Collect Payments', 'slug' => 'collect-payments', 'description' => 'Can record payments'],
                ['name' => 'Manage Payments', 'slug' => 'manage-payments', 'description' => 'Can edit, delete payments'],
            ],
            'expenses' => [
                ['name' => 'View Expenses', 'slug' => 'view-expenses', 'description' => 'Can view expense records'],
                ['name' => 'Manage Expenses', 'slug' => 'manage-expenses', 'description' => 'Can create, edit, delete expenses'],
            ],
            'exams' => [
                ['name' => 'View Exams', 'slug' => 'view-exams', 'description' => 'Can view exam records'],
                ['name' => 'Manage Exams', 'slug' => 'manage-exams', 'description' => 'Can create, edit exams and manage marks'],
            ],
            'reports' => [
                ['name' => 'View Reports', 'slug' => 'view-reports', 'description' => 'Can view system reports'],
                ['name' => 'Export Reports', 'slug' => 'export-reports', 'description' => 'Can export/download reports'],
            ],
            'settings' => [
                ['name' => 'View Settings', 'slug' => 'view-settings', 'description' => 'Can view system settings'],
                ['name' => 'Manage Settings', 'slug' => 'manage-settings', 'description' => 'Can update system settings'],
            ],
            'users' => [
                ['name' => 'View Users', 'slug' => 'view-users', 'description' => 'Can view user accounts'],
                ['name' => 'Manage Users', 'slug' => 'manage-users', 'description' => 'Can create, edit, delete users'],
            ],
            'general' => [
                ['name' => 'Manage Roles', 'slug' => 'manage-roles', 'description' => 'Can create, edit, delete roles and permissions'],
                ['name' => 'Full Access', 'slug' => 'full-access', 'description' => 'Unrestricted admin access'],
            ],
        ];

        $created = [];
        foreach ($permissions as $group => $groupPerms) {
            foreach ($groupPerms as $p) {
                $perm = Permission::firstOrCreate(['slug' => $p['slug']], [
                    'name' => $p['name'],
                    'group' => $group,
                    'description' => $p['description'],
                ]);
                $created[$p['slug']] = $perm->id;
            }
        }

        $admin = Role::firstOrCreate(['slug' => 'admin'], [
            'name' => 'Administrator',
            'description' => 'Full system access',
            'is_default' => false,
        ]);
        $admin->permissions()->sync(array_values($created));

        $manager = Role::firstOrCreate(['slug' => 'manager'], [
            'name' => 'Manager',
            'description' => 'Operational management access',
            'is_default' => false,
        ]);
        $managerPerms = [
            $created['view-students'], $created['create-students'], $created['edit-students'],
            $created['view-courses'], $created['manage-courses'],
            $created['view-batches'], $created['manage-batches'],
            $created['view-teachers'], $created['manage-teachers'],
            $created['view-enrollments'], $created['manage-enrollments'],
            $created['take-attendance'], $created['view-attendance'],
            $created['view-payments'], $created['collect-payments'], $created['manage-payments'],
            $created['view-expenses'], $created['manage-expenses'],
            $created['view-exams'], $created['manage-exams'],
            $created['view-reports'], $created['export-reports'],
            $created['view-settings'],
        ];
        $manager->permissions()->sync($managerPerms);

        $staff = Role::firstOrCreate(['slug' => 'staff'], [
            'name' => 'Staff',
            'description' => 'Front desk and enrollment operations',
            'is_default' => true,
        ]);
        $staffPerms = [
            $created['view-students'], $created['create-students'], $created['edit-students'],
            $created['view-courses'], $created['view-batches'],
            $created['view-enrollments'], $created['manage-enrollments'],
            $created['take-attendance'],
            $created['view-payments'], $created['collect-payments'],
            $created['view-reports'],
        ];
        $staff->permissions()->sync($staffPerms);

        $teacher = Role::firstOrCreate(['slug' => 'teacher'], [
            'name' => 'Teacher',
            'description' => 'Teaching staff access',
            'is_default' => false,
        ]);
        $teacherPerms = [
            $created['view-exams'], $created['manage-exams'],
            $created['view-attendance'], $created['take-attendance'],
            $created['view-students'],
        ];
        $teacher->permissions()->sync($teacherPerms);

        $this->command->info('Roles and permissions seeded.');
    }
}