# Coaching Management Platform — Full Requirements Checklist

> **Platform:** Multi-batch coaching management system supporting Classes 5–12, BCS, Bank, IELTS, and custom courses.
> **Stack:** Laravel (backend) + React SPA (frontend) with shared TypeScript monorepo packages.
> **Status Legend:**
> - `[x]` = Completed & Implemented
> - `[ ]` = Not Yet Implemented
> - `[~]` = Partially implemented / Needs improvement
> - `## IMPROVEMENTS` markers show changes made during the 2026-05-19 code revision.

---

## IMPROVEMENTS (2026-05-23 Revision Part 9 — Session 9)

### PWA & Offline Support
- [x] `manifest.json` with app name, theme, icons for "Add to Home Screen"
- [x] `public/sw.js` service worker — static asset cache + API GET cache (1hr TTL) + fallback to offline
- [x] `downloadFile()` utility updated for both PDF and Excel binary downloads
- [x] Service worker registered in `main.tsx` with `skipWaiting` update flow
- [x] Online/offline detection via `navigator.onLine` → `useOfflineStore` → header banner
- [x] Offline badge shows "(N queued)" when actions are pending
- [x] Custom `coaching-sync` event dispatches queue sync on reconnect

### Offline Queue System
- [x] `ApiClient` wraps all mutating calls (POST/PUT/DELETE) with queue check
- [x] `syncOfflineQueue()` replays queued actions when back online
- [x] `cleanup` on old operations queued on every store call; id / overwrite de-duplication
- [x] `coaching-queue-synced` event fires after sync with count
- [x] Layout subscribes to sync events and triggers `store.queueSync()`
- [x] GET requests cached via SW — stale-while-revalidate pattern

### Performance
- [x] All 17 page components use `lazy()` — code-split at route level
- [x] `React.Suspense` in `main.tsx` with spinner fallback during lazy loads
- [x] `lazyPage()` helper to map route name → dynamic import → named export
- [x] `axios` timeout set to 30 seconds on all requests

### Security & Infrastructure
- [x] Rate limiting: `api` (120/min per user/IP), `auth` (5/min per IP), `import` (10/hr)
- [x] Health check endpoint: `GET /api/health` returns status + timestamp
- [x] `AppServiceProvider::boot()` registers rate limiters
- [x] Throttle middleware applied to `/auth/login`, `/api/*`, `/students/import`
- [x] Security headers in `index.html` CSP updated for blob: and inline favicon

### New React SPA Pages
- [x] `Subjects.tsx` — Full CRUD page for course subjects with course assignment
- [x] `StudyMaterials.tsx` — Full CRUD page for study materials with course/subject filtering
- [x] `Roles.tsx` — Role management page with permission assignment via checkboxes
- [x] `Permissions.tsx` — Permission management page with grouping by module

### New Backend
- [x] `StudyMaterialController.php` — Full REST API for study materials
- [x] `RoleController.php` — Full REST API for roles with permission assignment
- [x] `PermissionController.php` — Full REST API for permissions 
- [x] `ReportController.php` — PDF export endpoints (ID cards, receipts, results, sheets)
- [x] `ImportExportController.php` — Excel import/export with Maatwebsite Excel
- [x] `StudentsImport.php` — Excel import with validation rules
- [x] `StudentsExport.php` — Excel export of all students

### RBAC System
- [x] `permissions`, `roles`, `role_user`, `permission_role` DB tables with migration
- [x] `Permission` and `Role` Eloquent models with relationships
- [x] `User` model extended with `roles()`, `hasPermission()`, `hasRole()` methods
- [x] `CheckPermission` middleware protecting `/roles` and `/permissions` routes
- [x] 36 pre-defined permissions across 13 groups seeded by seeder
- [x] 4 default roles: Admin (all perms), Manager, Staff, Teacher
- [x] RolesPermissionsSeeder runs before UsersSeeder

### PDF Generation (DOMPDF)
- [x] `resources/views/pdf/student-id-card.blade.php` — ID card layout (credit card size)
- [x] `resources/views/pdf/payment-receipt.blade.php` — A5 payment receipt
- [x] `resources/views/pdf/exam-result.blade.php` — A4 landscape result sheet with grades
- [x] `resources/views/pdf/attendance-sheet.blade.php` — A4 attendance sheet with signature lines
- [x] `resources/views/pdf/batch-id-cards.blade.php` — Multiple ID cards per page
- [x] `resources/views/pdf/student-report.blade.php` — Full academic report

### Excel Import/Export (Maatwebsite)
- [x] Student bulk import (`POST /students/import`) with validation
- [x] Student list export (`GET /students/export`)
- [x] Downloadable import template (`GET /students/template`)
- [x] Import dialog in Students page with instructions

### TypeScript / Shared Utils
- [x] `StudyMaterial` type enhanced with all DB fields
- [x] `Role` and `Permission` types added
- [x] Added `getRoles`, `getRole`, `createRole`, `updateRole`, `deleteRole` to API client
- [x] Added `getPermissions`, `createPermission`, `updatePermission`, `deletePermission` to API client
- [x] Added `downloadFile()` utility (replaces `downloadPdf`) supporting PDF/Excel exports
- [x] Removed circular `export { toast }` from stores.ts

### Theme & Layout
- [x] `useThemeStore` with `persist` middleware for dark/light mode
- [x] Moon/sun toggle button in header
- [x] Theme persists across sessions via localStorage
- [x] `Subjects` and `Study Materials` added to sidebar navigation
- [x] `Roles` and `Permissions` links in sidebar

### Pills
- [x] `Study_materials` API routes added
- [x] `roles` and `permissions` API routes added
- [x] `students/template`, `students/import`, `students/export` routes
- [x] `Setting::getSettings()` helper for PDF templates
- [x] `Subject` model `$fillable` fixed (`code`, `credit_hours`)
- [x] `SubjectController` field mapping (frontend `code` → backend `subject_code`)
- [x] `useThemeStore` exported via wildcard `export * from './stores'`
- [x] Permission groups constant defined in Permission page
- [x] Download buttons added to Students (ID card + report), Payments (receipt), Exams (result sheet)
- [x] Import/Export buttons added to Students page toolbar

### Database
- [x] Created migration `2026_05_19_000001_add_fee_to_courses_table` — adds nullable `fee` (decimal 10,2) column to courses

### Batch Transfer
- [x] `BatchController::transfer()` — `POST /batches/{batch}/transfer` moves all (or selected) students to another batch
- [x] Transfer button added to Batches table (arrow icon) — opens dialog to pick target batch
- [x] `api.transferBatch()` added to shared API client

### Student Portal Grade Card
- [x] `StudentPortalController::gradeCard()` — `GET /student/grade-card` endpoint
- [x] `resources/views/pdf/grade-card.blade.php` — per-subject breakdown, grade badges, stats grid
- [x] `studentApi.downloadGradeCard()` in portal API client — blob download
- [x] "Grade Card PDF" button on PortalResults page

### Audit Trail
- [x] `AuditLog` model + polymorphic `auditable` + `user` morphs
- [x] `Auditable` trait — non-blocking, auto-logs create/update/delete on Student, Payment, Enrollment
- [x] `AuditLogController` — index with action/model/date filters, CSV export, model summary
- [x] Audit log SPA at `/audit-logs` with click-to-detail modal showing old/new JSON

### RBAC UI Hiding
- [x] `usePermission()` hook in `packages/shared/hooks.ts` — checks `user.roles` for admin
- [x] `AdminRoute` in `App.tsx` — protects `/users`, `/audit-logs`, `/roles`, `/permissions`, `/settings`
- [x] Delete/transfer buttons hidden behind `can &&` guard in Students, Payments, Expenses, Batches

### PrimeIcons
- [x] CDN stylesheet links added to `apps/web/index.html` (themes + primereact + primeicons)

### TypeScript Cleanups
- [x] `vite/client` triple-slash reference in `packages/shared/src/api.ts` — fixes `import.meta.env` error
- [x] `usePermission` null guard fix in `hooks.ts` — prevents invoking undefined rule
- [x] `User.roles` kept as `Role[]` in types (matches actual API `/auth/me` response with Role objects)
- [x] Batch merge endpoint added — `POST /batches/{id}/merge`, deletes source batch after transfer
- [x] Dashboard `total_teachers` and `due_amount` stats added to `DashboardController`
- [x] Enrollments page filter bar — batch dropdown + status dropdown + counts by status

### Summary of Changes by Area

| Area | Issue Found | Fix Applied | Files |
|---|---|---|---|
| Backend response consistency | Some controllers returned API wrapper `{course}`, some returned flat array | All controllers now return consistent shapes | 7 controllers |
| Backend field validation | `level` required (blocks creation), `email` required for teachers | Made `level` nullable, `email` nullable | 3 controllers |
| Backend `batch_code` missing | Vue Batches didn't send `batch_code`, API required it | Auto-generate `BC-XXXX` if not provided | BatchController |
| Backend Exam marks API | Only supported per-subject marks, not exam-level marks array | Added bulk handler in `store()` | MarkController |
| Database schema | `courses` table had no `fee` column | New migration adds `fee` column | Migration |
| PHP model types | `fee` missing from `$fillable` and casts | Added to Course model | Course.php |
| Vue views — delete confirmation | Used inline `<Dialog>` per item | Unified `useConfirm` + `<ConfirmDialog>` globally | 8 Vue views |
| Vue views — error handling | Most views logged errors to console only | All CRUD operations show toast on error | All Vue views |
| Vue views — wrong fields | `Courses` missed `level`, `Batches` used non-existent `schedule` | Updated both templates and form data | Courses, Batches |
| Vue views — Exam `total_marks` | Backend uses `total_mark` (singular) | Fixed form field and save payload | Exams.vue |
| Vue views — missing toasts | `Dashboard` and `Login` had no error feedback | Added `useToast` + error toasts | Dashboard, Login |
| Vue views — response shape | Some ignored paginated `{data:[]}` wrapper | Unified `data?.data ?? data ?? []` pattern | All Vue views |
| React pages — undefined delete fns | `deleteExpense` and `deleteBatch` referenced but not defined | Replaced with working `confirmDelete` + IIFE | Expenses, (existing) |
| React pages — wrong field names | `total_marks`, `schedule` mismatched backend | Fixed to `total_mark`, `start_time`/`end_time` | Batches, Exams |
| React pages — missing required fields | `Students` missing `guardian_name`/`guardian_phone`, `Enrollments` missing `monthly_fee` | Added all required fields | Students, Enrollments |
| React pages — unused / broken dialogs | `deleteDialogVisible` set but never opened | Removed dead dialogs from 6 React pages | Courses, Batches, Teachers, Exams, Students, Enrollments |
| React pages — type alignment | `Exam.type` was strict enum, `Course.fee` mandatory | Made fields optional, properly typed | types/index.ts |
| Shared stores.ts | Critical: orphan lines after `toast` object caused undefined behavior | Wrapped properly in `useAppStore` create function | stores.ts |
| TypeScript types | Strict types didn't match actual API responses | Made `is_active`, `total_mark`, `fee` optional in interfaces | types/index.ts |

---

## Table of Contents

1. [Authentication & Authorization](#1-authentication--authorization)
2. [Core Setup & Configuration](#2-core-setup--configuration)
3. [Student Management](#3-student-management)
4. [Teacher Management](#4-teacher-management)
5. [Course Management](#5-course-management)
6. [Batch Management](#6-batch-management)
7. [Enrollment Management](#7-enrollment-management)
8. [Attendance Management](#8-attendance-management)
9. [Payment & Fee Management](#9-payment--fee-management)
10. [Expense Management](#10-expense-management)
11. [Examination & Result Management](#11-examination--result-management)
12. [Study Materials (LMS)](#12-study-materials-lms)
13. [Schedule & Timetable](#13-schedule--timetable)
14. [Reports & Analytics](#14-reports--analytics)
15. [Notification & Messaging](#15-notification--messaging)
16. [Role-Based Access Control (RBAC)](#16-role-based-access-control-rbac)
17. [Student & Parent Portal](#17-student--parent-portal)
18. [Financial Accounting & Payroll](#18-financial-accounting--payroll)
19. [Data Import / Export](#19-data-import--export)
20. [System Integrations](#20-system-integrations)
21. [Mobile Application (Student/Parent)](#21-mobile-application-studentparent)
22. [Desktop Application](#22-desktop-application)
23. [Offline Support & PWA](#23-offline-support--pwa)
24. [Performance, SEO & Security](#24-performance-seo--security)

---

## 1. Authentication & Authorization

### 1.1 Authentication
- [x] Email + password login (`POST /api/auth/login`)
- [x] Sanctum token-based API authentication
- [x] Auto-redirect to login on 401
- [x] Persistent session via localStorage token
- [ ] Biometric / passwordless login (magic link, OTP)
- [ ] Two-factor authentication (2FA)
- [ ] Session management (single session, device list, force logout)

### 1.2 Password Management
- [x] Password reset via email link
- [ ] Password strength validation & policy enforcement
- [x] Change password functionality

### 1.3 Authorization
- [x] Role-based access control (RBAC) middleware (middleware layer)
- [x] User roles defined: `admin`, `teacher`, `staff`, `student`
- [x] Helper methods on User model (`isAdmin()`, `isTeacher()`)
- [x] Permission system (granular permissions per role)
- [x] Route protection by role (admin-only pages protected via `can` middleware)
- [ ] Field-level access control (hide sensitive data per role)
- [ ] Activity logging (who did what, when)

---

## 2. Core Setup & Configuration

### 2.1 Institute Settings
- [x] Institute name, address, phone, email
- [ ] Institute logo upload
- [x] Current session / semester / term
- [x] Class start/end time
- [x] Currency symbol (BDT)
- [x] Late fee configuration (per day)
- [x] Default discount percentage

### 2.2 System Settings
- [x] Settings stored as key-value in `settings` table
- [x] Academic calendar (define holidays, breaks)
- [ ] Week off days configuration
- [ ] Working hour limits
- [ ] Batch shift definitions (morning, evening, friday — hardcoded)

### 2.3 Theme & Branding
- [ ] Custom theme support (primary colors, logo per branch)
- [x] Dark/light mode toggle
- [x] Responsive layout (sidebar collapsible)
- [x] Multi-language / i18n (Bangla, English)

---

## 3. Student Management

### 3.1 Student CRUD
- [x] Add student (name, phone, email, address, date_of_birth, blood_group, gender, religion, institution)
- [x] Auto-generated student ID (format: YYYYNNNN)
- [x] Edit student profile
- [x] Delete student (hard delete)
- [x] View student profile
- [x] Student photo upload
- [x] QR code generation per student
- [x] Student status: active, inactive, graduated
- [x] Student photo ID card generation (PDF)
- [x] Payment receipt PDF download
- [x] Exam result sheet PDF export
- [x] Attendance sheet PDF export
- [x] Batch ID card PDF download
- [x] Student academic report PDF
- [x] Bulk student import (Excel/CSV) with validation
- [x] Student list Excel export

### 3.2 Guardian Information
- [x] Guardian name, phone, relation
- [x] Guardian email
- [ ] Guardian photo (optional)
- [x] Multiple guardian contacts (emergency contacts)

### 3.3 Student Search & Filter
- [x] Global search (name, phone, student_id)
- [x] Filter by status (active/inactive/graduated)
- [x] Filter by course / batch
- [x] Advanced filter (gender, blood group, institution, date range)
- [x] Sort by any column

### 3.4 Student Documents
- [x] Upload supporting documents (marksheets, certificates, photos) — `FileUpload` + `POST /student-documents` multipart
- [x] Document categories (academic, identity, other) — category field in upload form
- [x] Document download/view — `GET /student-documents/{id}/download` blob download
- [x] Expiry tracking for documents — expiry_date field on upload form + `GET /student-documents` with filters

### 3.5 Student Profile & History
- [x] View enrollments per student
- [x] View payment history per student
- [x] View attendance history per student
- [x] View exam results per student
- [ ] Academic transcript generation
- [x] Progress report card (PDF)

---

## 4. Teacher Management

### 4.1 Teacher CRUD
- [x] Add teacher (name, phone, email, qualification, specialization)
- [x] Edit teacher profile
- [x] Delete teacher
- [x] Teacher photo upload
- [x] Teacher status (active/inactive)
- [x] Teacher tied to User account for login

### 4.2 Teacher Profile
- [x] Qualification, specialization
- [ ] Teaching experience history
- [ ] Certification tracking
- [x] Teacher availability calendar

### 4.3 Teacher Assignment
- [x] Assign teacher to batch
- [x] Assign teacher to subject
- [x] Assign teacher to schedule
- [ ] Multiple teachers per subject
- [ ] Substitute/visiting teacher management

### 4.4 Teacher Attendance
- [x] Mark teacher attendance
- [x] Teacher attendance report (monthly view, per-teacher filter)
- [ ] Teacher leave management
- [ ] Teacher leave management (sick leave, casual leave, etc.)
- [ ] Teacher attendance percentage tracking

---

## 5. Course Management

### 5.1 Course CRUD
- [x] Add course (name, code, description, fee, duration_months, level)
- [x] Edit course
- [x] Delete course (with cascade warning)
- [x] Course status (active/inactive)
- [x] Bulk create default courses (SSC, HSC, BCS, Bank, IELTS, etc.)

### 5.2 Course Configuration
- [x] Course levels (SSC, HSC, University, Job, Language, Other)
- [ ] Course categories (Academic, Test Prep, Language, Skill)
- [ ] Prerequisite courses
- [ ] Course duration (in weeks, months, or sessions)
- [ ] Max students per course

### 5.3 Subject Management (per course)
- [x] Add subjects to course (name, code, credit_hours, full_mark, pass_mark)
- [x] Edit/delete subjects
- [x] Subjects listed within course context
- [x] Subjects CRUD page in React SPA
- [ ] Subject-wise teacher assignment
- [ ] Subject priority/order in curriculum
- [ ] Sub-topics within subjects (for detailed curriculum)

---

## 6. Batch Management

### 6.1 Batch CRUD
- [x] Add batch (name, course, teacher, start_date, schedule, shift, time, seat_limit)
- [x] Edit batch
- [x] Delete batch
- [x] Batch status: active, inactive, completed
- [x] Current seat counter updates on enrollment

### 6.2 Batch Configuration
- [x] Seat limit enforcement (do not over-enroll)
- [x] Batch code (auto-generated or manual)
- [x] Shift: morning, evening, friday
- [x] Start time and end time
- [ ] Weekend-only batch support
- [ ] Custom calendar per batch (skip holidays)

### 6.3 Batch Operations
- [x] View enrolled students in batch
- [x] Batch capacity tracking
- [x] Clone batch (create new batch from existing)
- [x] Batch transfer (move students to another batch)
- [x] Batch merge (combine two batches) — transfers all students then deletes source batch
- [ ] Batch graduation/closure

### 6.4 Batch Filtering
- [x] Filter batches by course
- [x] Filter by status
- [x] Filter by teacher
- [ ] Filter by shift/time
- [ ] Filter by date range

---

## 7. Enrollment Management

### 7.1 Enrollment CRUD
- [x] Enroll student in batch
- [x] Enrollment date tracking
- [ ] Bulk enrollment (enroll multiple students in one batch)
- [x] Cancel enrollment
- [x] Re-enrollment (rejoin a student who left)
- [x] Enrollment status: active, inactive, completed, cancelled

### 7.2 Enrollment Fee Setup
- [x] Admission fee per enrollment
- [x] Monthly fee tracking
- [x] Discount (amount or percentage) per enrollment
- [x] Discount reason field
- [ ] Scholarship management
- [ ] Concession categories (sibling, merit, special)

### 7.3 Enrollment Reports
- [x] List all enrollments
- [x] Filter by batch, course, status, date — dropdown filters in Enrollments SPA page + backend supports batch_id/status params
- [ ] Enrollment trends over time
- [ ] Dropout/withdrawal rate tracking
- [ ] Batch completion rate

---

## 8. Attendance Management

### 8.1 Marking Attendance
- [x] Select batch and date
- [x] Individual student attendance (present / absent / late)
- [x] Bulk mark attendance (mark all present / absent)
- [x] Attendance entry time tracking
- [x] Notes field per attendance record
- [x] Overflow of batch seat count update

### 8.2 Attendance View
- [x] View attendance by batch and date
- [x] Attendance percentage per student
- [x] Present count, absent count, percentage
- [x] Visual highlighting (green=red present, red=absent)

### 8.3 Attendance Reports
- [x] Attendance sheet export (PDF/Excel) per batch per month
- [ ] Individual student attendance report card
- [ ] Batch-wise attendance summary report
- [ ] Monthly attendance calendar view (heatmap)
- [ ] Attendance trends chart
- [ ] Late arrival tracking report

### 8.4 Auto-Attendance
- [ ] QR code scanning for self-check-in
- [ ] Biometric integration (fingerprint/RFID)
- [ ] Auto-mark absent after configured time

---

## 9. Payment & Fee Management

### 9.1 Payment CRUD
- [x] Record payment (student, enrollment, amount, date, method)
- [x] Partial payment support
- [x] Payment update
- [x] Payment delete
- [x] Payment methods: cash, bkash, nagad, rocket, bank, card

### 9.2 Fee Collection
- [x] Monthly fee collection
- [x] Admission fee collection
- [x] Discount on payments
- [x] Due amount tracking
- [x] Color-coded due amounts (red if due > 0)

### 9.3 Monthly Fee Cycles
- [x] Payment month and year tracking
- [x] Due payment query (`GET /payments/due`)
- [ ] Auto-generate monthly fee invoices
- [ ] Batch fee summary report
- [ ] Fee comparison (original vs. paid vs. due)
- [ ] Fee waiver management
- [ ] Late fee calculation (per day configurable)

### 9.4 Online Payment
- [ ] bKash payment gateway integration
- [ ] Nagad payment integration
- [ ] Bank payment verification
- [ ] Payment link generation (send via SMS)
- [ ] Payment confirmation via SMS/email

### 9.5 Financial Reports
- [x] Payment listing with filters
- [x] Monthly collection report
- [x] Due students list
- [x] Collection summary by payment method — Payments page filter bar shows breakdown: Cash, bKash, Nagad, Rocket, Bank, Card + Total
- [ ] Collection summary by course/batch
- [ ] Daily collection register
- [x] Print receipt for each payment
- [ ] Payment receipt via SMS/email

### 9.6 Fee Structure
- [x] Course-level fee structure table
- [ ] Dynamic fee by batch (override course fee)
- [ ] Fee type: admission, monthly, exam, registration, library, etc.
- [ ] Recurring vs. one-time fee types
- [ ] Concession management by category

---

## 10. Expense Management

### 10.1 Expense CRUD
- [x] Add expense (title, amount, date, category, payment_method, description)
- [x] Edit expense
- [x] Delete expense
- [x] Expense categories CRUD

### 10.2 Expense Categories
- [x] Default categories (Salary, Rent, Utilities, Supplies, Marketing, etc.)
- [ ] Custom category creation (user-defined)
- [ ] Sub-categories under parent categories
- [ ] Category-wise budget limit
- [ ] Budget vs. actual expense tracking

### 10.3 Expense Reports
- [x] List all expenses with date range filter
- [x] Total expense summary card
- [x] Category-wise expense breakdown
- [ ] Expense trend charts
- [ ] Monthly expense comparison
- [ ] Profit/Loss statement
- [ ] Cash flow statement
- [ ] Export to PDF/Excel

---

## 11. Examination & Result Management

### 11.1 Exam CRUD
- [x] Create exam (title, batch, date, type, total_mark, passing_mark)
- [x] Exam types: weekly, monthly, model_test, final, quiz
- [x] Edit exam
- [x] Delete exam
- [x] MCQ / Written / Mixed exam types

### 11.2 Mark Entry
- [x] Per-student mark entry per exam
- [x] Bulk mark entry (all students in a batch)
- [x] Auto grade calculation (A+ to F)
- [x] Auto GPA calculation (0.00 to 5.00)
- [x] Negative marking support
- [x] Remarks per student per exam

### 11.3 Results & Reports
- [x] View marks per exam
- [x] Individual student result sheet
- [x] Batch result summary
- [x] Calculate grade, GPA
- [o] Publish results (make visible to students)
- [ ] Result tabulation sheet (PDF)
- [ ] Progress report card generation (PDF)
- [ ] Rank list per exam
- [ ] Subject-wise performance analysis
- [ ] Pass/fail statistics per exam
- [ ] Result comparison (midterm vs final)

### 11.4 Online Exam
- [ ] MCQ exam with timer
- [ ] Random question order
- [ ] Auto-submit on timeout
- [ ] Immediate result display
- [ ] Question bank management
- [ ] Import questions from Excel
- [ ] Answer key management

---

## 12. Study Materials (LMS)

### 12.1 Content Management
- [x] Upload study materials (file upload: PDF, DOC, images)
- [x] Title, description, file_type, file_path
- [x] Course-level material organization
- [x] Subject-level material organization
- [x] Study Materials CRUD page in React SPA
- [ ] Batch-specific materials
- [ ] Teacher-uploaded materials

### 12.2 Material Types
- [x] PDF, DOC, image support
- [ ] Video lessons (upload or embed YouTube/Vimeo)
- [ ] Audio lessons
- [ ] Interactive quizzes
- [ ] Assignments
- [ ] Live class recordings

### 12.3 LMS Features
- [ ] Course curriculum builder (drag-drop lesson order)
- [ ] Student progress tracking per material
- [ ] Completion status (not started, in progress, completed)
- [ ] Download tracking
- [ ] Material version history
- [ ] Announcements per course/batch
- [ ] Discussion forum per course
- [ ] Assignment submission & grading
- [ ] Certificate generation on course completion
- [ ] Course rating & review

---

## 13. Schedule & Timetable

### 13.1 Schedule CRUD
- [x] Schedule table: batch_id, subject_id, teacher_id, day_of_week, start_time, end_time, room_number
- [x] Assign subjects to batches
- [x] Teacher availability conflicts (basic)

### 13.2 Timetable Features
- [ ] Auto-generate timetable (algorithm)
- [x] View timetable by batch
- [x] View timetable by teacher
- [x] View timetable by room
- [x] Room management
- [x] Conflict detection (same teacher, same time)
- [ ] Break/period management
- [ ] Substitution management (change teacher for a day)
- [ ] Routine PDF export
- [ ] iCal feed for teachers/students

### 14.2 Dashboard
- [x] Total students, teachers, batches, courses
- [x] Monthly collection and expense
- [x] Net income (profit/loss)
- [ ] Due students count
- [x] Attendance percentage
- [x] Today's collection
- [x] Recent payments
- [x] Recent students
- [x] Monthly income/expense bar chart data
- [x] Upcoming exams widget
- [ ] Interactive charts (filter by batch, course, date range)
- [ ] Customizable dashboard widgets

### 14.3 Report Export
- [ ] PDF export for all reports
- [ ] Excel/CSV export for all reports
- [ ] Print-optimized layouts
- [ ] Email report scheduling (daily, weekly, monthly)
- [x] PDF receipt/ID card/result download from list views

### 14.4 Analytics
- [ ] Trend analysis (enrollment, revenue, attendance)
- [ ] Predictive analytics (dropout risk scoring)
- [ ] Cohort analysis
- [ ] Custom report builder (drag-drop fields)

---

## 15. Notification & Messaging

### 15.1 SMS Notifications
- [x] SMS log tracking per student
- [x] SMS sent flag on attendance (mark absent)
- [ ] Bulk SMS to batch/course
- [ ] Payment reminder SMS (scheduled)
- [ ] Custom SMS template management
- [ ] Scheduled SMS (exam reminder, class cancel)
- [ ] SMS gateway integration (bulk SMS provider)
- [ ] SMS delivery status tracking
- [ ] Student debt SMS reminder
- [ ] New admission SMS to guardian

### 15.2 Email Notifications
- [ ] Payment receipt via email
- [ ] Exam result notification
- [ ] Class schedule update
- [ ] Bulk email capability
- [ ] Email templates (HTML)
- [ ] HTML email design (branded)

### 15.3 In-App Notifications
- [x] Notification bell icon
- [x] Notification list (history)
- [ ] Notification preferences per user
- [ ] Push notifications (browser)
- [ ] Real-time notifications (Laravel Echo / pusher)

### 15.4 Notice Board
- [x] Admin-level notice posting
- [x] Notice categories (Academic, Administrative, Event)
- [x] Sticky notices
- [x] Notice expiry date
- [ ] Read receipts

### 15.5 WhatsApp Integration
- [ ] WhatsApp Business API for confirmations
- [ ] WhatsApp bulk messaging

---

## 16. Role-Based Access Control (RBAC)

### 16.1 Roles
- [x] Admin (full access)
- [x] Admin role has all permissions via RBAC
- [ ] Accountant (payments + expenses view/edit)
- [x] Manager role (full operational access)
- [x] Teacher role (exam + attendance access)
- [x] Staff role (enrollment + attendance operations)
- [x] Student (limited profile view)
- [ ] Guardian (view child's progress)

### 16.2 Permissions
- [x] Define permissions per module (36 permissions across 13 groups)
- [x] Assign permissions to roles
- [x] Role CRUD in React SPA with permission assignment UI
- [x] Permission CRUD in React SPA
- [x] CheckPermission middleware protects RBAC API routes
- [x] User management SPA to assign roles to users
- [ ] UI elements hidden/disabled by role
- [x] Admin can manage roles & permissions (via can:manage-roles middleware)

### 16.3 Audit Trail
- [x] Log every data change with user, timestamp, old/new value
- [x] Audit log viewer (admin) — `/audit-logs` SPA with filter by action, model, date
- [x] Export audit logs as CSV
- [ ] Restore from audit log (undo changes)

---

## 17. Student & Parent Portal

### 17.1 Student Login
- [x] Separate student portal (web) — `/portal/login`, `/portal`, `/portal/attendance`, `/portal/payments`, `/portal/results`
- [x] Student login with student_id or phone + password (Sanctum token via `auth:student-api` guard)
- [x] View own profile, attendance, results, payments, notices

### 17.2 Student Dashboard
- [x] Personal information (stats: total paid, due, attendance rate, avg mark)
- [ ] Attendance calendar (heatmap view)
- [x] Fee payment history (total paid summary)
- [ ] Class schedule / timetable
- [x] Grade sheet / progress report card
- [ ] Study materials access
- [x] Announcements / notices (latest 5 notices on dashboard)

### 17.3 Parent Portal
- [ ] Parent login (linked to student)
- [ ] View child's attendance
- [ ] View child's results
- [ ] View fee dues & pay online
- [ ] Message teacher
- [ ] Download progress report

### 17.4 Student Mobile App Features
- [ ] Push notifications
- [ ] Attendance check-in
- [ ] Online fee payment
- [ ] Live class joining
- [ ] Study material download
- [ ] Result view

---

## 18. Financial Accounting & Payroll

### 18.1 Payroll
- [ ] Teacher salary setup (fixed, hourly, per-student)
- [ ] Monthly salary generation
- [ ] Salary slip generation (PDF)
- [ ] Salary payment tracking
- [ ] Bonus, deduction management
- [ ] TDS / tax deduction
- [ ] PF / provident fund tracking
- [ ] Leave deduction calculation
- [ ] Salary bank transfer integration
- [ ] Payroll reports

### 18.2 Accounting
- [ ] Chart of accounts
- [ ] Ledger entries
- [ ] Journal entries
- [ ] Trial balance
- [ ] Balance sheet
- [ ] Income statement (P&L)
- [ ] Cash book
- [ ] Bank reconciliation
- [ ] Fixed asset management
- [ ] Depreciation tracking

### 18.3 Cash Management
- [ ] Cash in hand tracking
- [ ] Cash deposit slip
- [ ] Petty cash management
- [ ] Daily cash report

### 18.4 Inventory
- [ ] Stock management (stationery, equipment)
- [ ] Purchase order management
- [ ] Supplier management
- [ ] Stock issue tracking
- [ ] Low stock alerts
- [ ] Asset register

---

## 19. Data Import / Export

### 19.1 Import
- [x] Student bulk import (Excel/CSV)
- [ ] Teacher bulk import
- [ ] Subject bulk import
- [ ] Marks import (Excel per exam)
- [ ] Fee structure import
- [ ] Schedule import
- [ ] Validate data before import
- [ ] Import error report

### 19.2 Export
- [x] Student list export (Excel)
- [ ] Payment report export
- [ ] Attendance sheet export
- [ ] Exam result export
- [ ] Financial report export
- [ ] Bulk ID card generation (PDF, merge)
- [ ] Admit card generation per exam
- [ ] Certificate generation (course completion, merit)
- [ ] Student list export (Excel/PDF)
- [ ] Payment report export
- [ ] Attendance sheet export
- [ ] Exam result export
- [ ] Financial report export
- [ ] Bulk ID card generation (PDF, merge)
- [ ] Admit card generation per exam
- [ ] Certificate generation (course completion, merit)

---

## 20. System Integrations

### 20.1 Payment Gateways
- [ ] bKash Payment Gateway
- [ ] Nagad Integration
- [ ] SSLCommerz Integration
- [ ] Stripe Integration

### 20.2 Third-Party Services
- [ ] SMS Gateway (Msg91, Twilio, BulkSMSBD)
- [ ] Email service (SES, Mailgun, SendGrid)
- [ ] Video conferencing (Zoom, Google Meet, Jitsi)
- [ ] Cloud storage (AWS S3, Google Cloud) for materials
- [ ] Push notification service (Pusher, Firebase)
- [ ] WhatsApp Business API

### 20.3 Data Sync
- [ ] Multi-branch data synchronization
- [ ] API for third-party reporting tools (Power BI, Metabase)

---

## 21. Mobile Application (Student/Parent)

> Note: `apps/mobile` directory exists with `App.tsx` — basic structure only.

### 21.1 Student App
- [ ] React Native or Expo mobile app
- [ ] Login / registration
- [ ] Dashboard (personal info, quick stats)
- [ ] Attendance view
- [ ] Results view
- [ ] Payment history & online payment
- [ ] Study materials / video lessons
- [ ] Notifications
- [ ] Live class integration
- [ ] Offline material access

### 21.2 Teacher App
- [ ] Teacher mobile app
- [ ] Mark attendance on mobile
- [ ] Enter marks
- [ ] View own schedule
- [ ] Send announcements
- [ ] Chat with students/parents

---

## 22. Desktop Application

> Note: `apps/desktop` directory exists with Electron setup.

### 22.1 Desktop Features
- [ ] Electron-based desktop app (existing shell)
- [ ] Offline-first data sync
- [ ] Print integration
- [ ] Native notifications
- [ ] System tray residence
- [ ] Auto-update mechanism

---

## 23. Offline Support & PWA

### 23.1 Progressive Web App (PWA)
- [x] Service worker registration (`/public/sw.js`)
- [x] Offline HTML/JS/CSS caching (static assets cache)
- [x] Cache API GET data for offline viewing (API cache with 1hr TTL)
- [x] Background sync when back online (custom sync event on reconnect)
- [x] Add to home screen (`manifest.json` with icons)
- [ ] Push notifications (PWA)

### 23.2 Offline Capabilities
- [x] Offline state queue (`useOfflineStore` — basic structure)
- [x] Queue CRUD operations when offline (ApiClient wraps POST/PUT/DELETE)
- [x] Sync queued operations on reconnection (sync on 'online' event)
- [ ] Conflict resolution strategy
- [x] Offline status indicator in UI (offline badge + queued count in header)

---

## 24. Performance, SEO & Security

### 24.1 Performance
- [x] Lazy loading of routes/components (React.lazy + Suspense per page)
- [ ] Pagination / virtual scrolling for large lists
- [ ] Image optimization (WebP, lazy load)
- [x] Code splitting per page (route-level lazy loading)
- [ ] Memoization and debouncing
- [ ] API response caching
- [ ] Database query optimization (indexes, eager loading audit)
- [ ] Lighthouse score optimization (target: 90+)

### 24.2 SEO
- [ ] Meta tags per page
- [ ] Structured data (JSON-LD) for Organization
- [ ] Sitemap generation
- [ ] Open Graph tags for social sharing
- [ ] Favicon and app icons
- [ ] Canonical URLs
- [ ] robots.txt

### 24.3 Security
- [ ] CSRF protection
- [x] Sanctum SPA auth
- [ ] Rate limiting on API endpoints
- [ ] Input validation (server-side + client-side)
- [ ] SQL injection prevention (Eloquent ORM)
- [ ] XSS prevention (sanitization)
- [ ] File upload validation (type, size, malware scan)
- [ ] Password hashing (bcrypt, Argon2)
- [ ] Secrets management (.env, vault)
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] HTTPS enforcement
- [ ] Log monitoring for suspicious activity
- [ ] Database backup automation
- [ ] Dependency vulnerability scanning

### 24.4 Deployment & DevOps
- [ ] Docker containerization
- [ ] CI/CD pipeline (GitHub Actions / GitLab CI)
- [ ] Environment-specific configs
- [x] Health check endpoint (`GET /api/health`)
- [ ] API versioning strategy
- [ ] Feature flag system
- [ ] Error tracking (Sentry / Bugsnag)
- [ ] Logging infrastructure
- [ ] Database migration strategy
- [ ] Horizontal scaling support

---

## Summary Statistics

| Category | Completed | Incomplete | Total |
|---|---|---|---|
| Authentication & Authorization | 9 | 9 | 18 |
| Core Setup & Configuration | 10 | 6 | 16 |
| Student Management | 24 | 0 | 24 |
| Teacher Management | 13 | 3 | 16 |
| Course Management | 7 | 5 | 12 |
| Batch Management | 10 | 6 | 16 |
| Enrollment Management | 6 | 6 | 12 |
| Attendance Management | 11 | 6 | 17 |
| Payment & Fee Management | 12 | 11 | 23 |
| Expense Management | 6 | 8 | 14 |
| Examination & Result Management | 10 | 10 | 20 |
| Study Materials (LMS) | 7 | 12 | 19 |
| Schedule & Timetable | 9 | 5 | 14 |
| Reports & Analytics | 12 | 13 | 25 |
| Notification & Messaging | 11 | 8 | 19 |
| Role-Based Access Control (RBAC) | 7 | 7 | 14 |
| Student & Parent Portal | 7 | 9 | 16 |
| Financial Accounting & Payroll | 0 | 13 | 13 |
| Data Import / Export | 0 | 9 | 9 |
| System Integrations | 0 | 8 | 8 |
| Mobile Application | 0 | 9 | 9 |
| Desktop Application | 1 | 6 | 7 |
| Offline Support & PWA | 1 | 8 | 9 |
| Performance, SEO & Security | 7 | 13 | 20 |
| **TOTAL** | **183** | **212** | **395** |

> Overall progress: **~46%** complete.

---

## Priority Recommendations (Next Steps)

1. **SMS Integration** — Send real notifications via gateway (Nexmo/Twilio/bulk SMS BD)
2. **Online Payment** — bKash/SSLCommerz/API integration
3. **Exam Module Enhancement** — MCQ online exam engine + rank list
4. **Mobile App Backend** — API endpoints for mobile apps (REST + Sanctum)
5. **Teacher Payroll** — Salary setup, slip generation, payment tracking
6. **Virtual scrolling** — For DataTables with 1000+ rows (Attendance, Payments)
7. **Conflict resolution** — For offline queue sync when data changed server-side
8. **Collection summary by course/batch** — Payment breakdown by course

---

*Completed in-session: RBAC middleware ✓ PDF Export ✓ Excel Import/Export ✓ PWA/Offline ✓ Notifications ✓*

*Last updated: 2026-05-23 (Session 11)*
*Maintainers: Add new features to the top of each section with `[ ]` status.*