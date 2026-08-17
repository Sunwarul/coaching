export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  roles?: Role[];
  permissions?: Permission[];
  photo?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: number;
  student_id: string;
  name: string;
  photo?: string;
  email?: string;
  phone: string;
  date_of_birth?: string;
  blood_group?: string;
  gender?: string;
  religion?: string;
  institution?: string;
  guardian_name?: string;
  guardian_phone?: string;
  guardian_relation?: string;
  guardian_email?: string;
  guardian_photo?: string;
  address?: string;
  qr_code?: string;
  status: 'active' | 'inactive' | 'graduated' | 'transferred';
  guardianContacts?: GuardianContact[];
  created_at?: string;
  updated_at?: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  description?: string;
  level?: string;
  fee?: number;
  duration_months?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Batch {
  id: number;
  course_id: number | null | undefined;
  course?: Course;
  name: string;
  batch_code?: string;
  shift?: string;
  start_time?: string;
  end_time?: string;
  start_date: string | null | undefined;
  end_date?: string;
  seat_limit: number;
  current_seats: number;
  is_active: boolean;
  teacher_id?: number | null;
  teacher?: Teacher;
  schedule?: string;
  status?: string;
  monthly_fee?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Teacher {
  id: number;
  name: string;
  email?: string;
  phone: string;
  qualification?: string;
  specialization?: string;
  photo?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: number;
  student_id: number | null | undefined;
  student?: Student;
  batch_id: number | null | undefined;
  batch?: Batch;
  enrollment_date: string;
  monthly_fee?: number;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Attendance {
  id: number;
  student_id: number;
  student?: Student;
  batch_id: number;
  batch?: Batch;
  date: string;
  status: 'present' | 'absent' | 'late';
  entry_time?: string;
  marked_by?: number;
  notes?: string;
  sms_sent?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Payment {
  id: number;
  student_id: number | null | undefined;
  student?: Student;
  enrollment_id?: number;
  payment_month?: string;
  payment_year?: number;
  amount: number;
  discount?: number;
  due_amount?: number;
  paid_amount: number;
  payment_method?: string;
  transaction_id?: string;
  payment_date: string;
  status?: string;
  received_by?: number;
  notes?: string;
  note?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Expense {
  id: number;
  expense_category_id: number | null | undefined;
  category_id?: number | null;
  category?: ExpenseCategory;
  title: string;
  amount: number;
  expense_date: string;
  payment_method?: string;
  transaction_id?: string;
  description?: string;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ExpenseCategory {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Exam {
  id: number;
  batch_id: number;
  batch?: Batch;
  title: string;
  type?: string;
  exam_date: string;
  start_time?: string;
  end_time?: string;
  total_mark?: number;
  passing_mark?: number;
  description?: string;
  is_active?: boolean;
  negative_marking?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Mark {
  id: number;
  exam_id: number;
  exam?: Exam;
  student_id: number;
  student?: Student;
  subject_id?: number;
  subject?: Subject;
  obtained_mark: number;
  full_mark: number;
  grade?: string;
  gpa?: number;
  remarks?: string;
  entered_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Subject {
  id: number;
  course_id: number;
  name: string;
  subject_code?: string;
  code?: string;
  credit_hour?: number;
  credit_hours?: number;
  full_mark?: number;
  pass_mark?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  course?: Course;
}

export interface StudyMaterial {
  id: number;
  course_id: number;
  subject_id?: number | null;
  title: string;
  description?: string;
  file_path?: string;
  file_type?: string;
  file_size?: number;
  material_type?: 'lecture_sheet' | 'pdf' | 'video' | 'link' | 'assignment' | 'other';
  is_active?: boolean;
  uploaded_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface SmsLog {
  id: number;
  student_id: number;
  message: string;
  status: 'pending' | 'sent' | 'failed';
  sent_at?: string;
  created_at?: string;
}

export interface Settings {
  id: number;
  institute_name: string;
  institute_address?: string;
  institute_phone?: string;
  institute_email?: string;
  current_session?: string;
  current_semester?: string;
  class_start_time?: string;
  class_end_time?: string;
  currency?: string;
  late_fee?: number;
  discount_percentage?: number;
  sms_enabled?: boolean;
  email_enabled?: boolean;
  payment_reminder?: boolean;
  reminder_days?: number;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface DashboardStats {
  total_students: number;
  total_teachers: number;
  total_batches: number;
  total_courses: number;
  monthly_income: number;
  monthly_expense: number;
  monthly_profit: number;
  monthly_collection: number;
  monthly_expenses: number;
  today_collection: number;
  net_income: number;
  due_students: number;
  due_amount: number;
  attendance_percentage: number;
  pending_payments: number;
  today_attendance?: {
    present: number;
    absent: number;
    total: number;
  };
  recent_payments?: Payment[];
  recent_students?: Student[];
  monthly_data?: { month: string; income: number; expense: number }[];
  upcoming_exams?: Exam[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export type StatusSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | undefined;

export interface Notice {
  id: number;
  title: string;
  content: string;
  category: 'academic' | 'administrative' | 'event' | 'general';
  is_sticky: boolean;
  is_active: boolean;
  created_by?: number;
  creator?: User;
  expires_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SystemNotification {
  id: number;
  user_id: number;
  title: string;
  body: string;
  type: string;
  link?: string;
  is_read: boolean;
  read_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AcademicCalendar {
  id: number;
  date: string;
  title: string;
  type?: string;
  description?: string;
  is_recurring: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Permission {
  id: number;
  name: string;
  slug: string;
  description?: string;
  group: string;
  created_at?: string;
  updated_at?: string;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_default?: boolean;
  permissions?: Permission[];
  created_at?: string;
  updated_at?: string;
}

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface FilterConfig {
  global?: {
    value: string | null;
    matchMode: string;
  };
}

export interface GuardianContact {
  id: number;
  student_id: number;
  name: string;
  phone: string;
  email?: string;
  relation: string;
  is_emergency: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherAttendance {
  id: number;
  teacher_id: number;
  teacher?: Teacher;
  date: string;
  present: boolean;
  status: string;
  remarks?: string;
  marked_by?: number;
  marker?: User;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherLeave {
  id: number;
  teacher_id: number;
  teacher?: Teacher;
  from_date: string;
  to_date: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_by?: number;
  approver?: User;
  approved_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StudentDocument {
  id: number;
  student_id: number;
  student?: Student;
  title: string;
  category: 'academic' | 'identity' | 'certificate' | 'photo' | 'other';
  file_path: string;
  file_type?: string;
  file_size?: number;
  expiry_date?: string;
  is_expired?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AuditLog {
  id: number;
  auditable_type?: string;
  auditable_id?: number;
  user_id?: number;
  user_type?: string;
  user?: User;
  action: 'created' | 'updated' | 'deleted';
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface Schedule {
  id: number;
  batch_id: number;
  subject_id: number;
  teacher_id?: number;
  batch?: Batch;
  subject?: Subject;
  teacher?: Teacher;
  day: 'saturday' | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  start_time: string;
  end_time: string;
  room?: string;
  created_at?: string;
  updated_at?: string;
}