import type { Student as StudentBase } from '@coaching/types';

export interface StudentProfile extends StudentBase {
  password?: string;
  last_login_at?: string;
  enrollments?: Array<{ id: number; batch?: { name: string; course?: { name: string } } }>;
  guardianContacts?: Array<any>;
}

export interface StudentAttendance {
  id: number;
  student_id: number;
  batch_id: number;
  batch?: { id: number; name: string };
  date: string;
  status: string;
  remarks?: string;
  created_at?: string;
}

export interface StudentPayment {
  id: number;
  student_id: number;
  paid_amount: number;
  payment_date: string;
  payment_method: string;
  month?: string;
  year?: number;
  status?: string;
  remarks?: string;
  received_by?: { name: string };
}

export interface StudentResult {
  id: number;
  student_id: number;
  exam_id: number;
  exam?: { id: number; title: string; batch?: { name: string }; subject?: { name: string } };
  obtained_mark: number;
  total_mark: number;
  grade?: string;
  gpa?: number;
}

export interface StudentNotice {
  id: number;
  title: string;
  content: string;
  category: string;
  is_sticky: boolean;
  expires_at?: string;
  created_at: string;
}

export interface StudentStats {
  total_paid: number;
  total_due: number;
  attendance_rate: number;
  avg_mark: number;
}

export interface StudentEnrich {
  student: StudentProfile;
  stats: StudentStats;
}