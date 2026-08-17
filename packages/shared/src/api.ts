/// <reference types="vite/client" />
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type {
  User,
  AuditLog,
  Student,
  Course,
  Batch,
  Teacher,
  Enrollment,
  Attendance,
  Payment,
  Expense,
  Exam,
  DashboardStats,
  Settings,
  Subject,
  StudyMaterial,
  Role,
  Permission,
  Notice,
  SystemNotification,
  AcademicCalendar,
  TeacherAttendance,
  TeacherLeave,
  StudentDocument,
  Schedule,
} from '@coaching/types';

const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000/api';

const OFFLINE_QUEUE_KEY = 'coaching_offline_queue';

interface QueuedAction {
  id: string;
  method: string;
  url: string;
  data?: any;
  timestamp: number;
}

const SKIP_QUEUE_PATTERNS = ['/auth/login', '/auth/logout', '/dashboard'];

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 30000,
    });

    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    window.addEventListener('coaching-sync', () => this.syncOfflineQueue());
  }

  private getQueue(): QueuedAction[] {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    } catch { return []; }
  }

  private saveQueue(queue: QueuedAction[]) {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  }

  private addToQueue(action: QueuedAction) {
    const queue = this.getQueue();
    const exists = queue.find(q => q.id === action.id);
    if (!exists) {
      queue.push(action);
      this.saveQueue(queue);
    }
  }

  async syncOfflineQueue(): Promise<void> {
    const queue = this.getQueue();
    if (!queue.length) return;

    const completed: string[] = [];
    for (const action of queue) {
      try {
        const config: AxiosRequestConfig = {
          method: action.method.toLowerCase() as any,
          url: action.url,
          data: action.data,
        };
        await this.client.request(config);
        completed.push(action.id);
      } catch { /* leave in queue */ }
    }

    if (completed.length) {
      const remaining = queue.filter(q => !completed.includes(q.id));
      this.saveQueue(remaining);
      window.dispatchEvent(new CustomEvent('coaching-queue-synced', { detail: { count: completed.length } }));
    }
  }

  getQueueCount(): number {
    return this.getQueue().length;
  }

  clearQueue() {
    this.saveQueue([]);
  }

  private isQueueable(method: string, url: string): boolean {
    if (method === 'GET') return false;
    return !SKIP_QUEUE_PATTERNS.some(p => url.includes(p));
  }

  private wrapRequest<T>(promise: Promise<T>, method: string, url: string, data?: any): Promise<T> {
    if (!navigator.onLine && this.isQueueable(method, url)) {
      const action: QueuedAction = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        method,
        url,
        data,
        timestamp: Date.now(),
      };
      this.addToQueue(action);
      const msg = method === 'POST' ? 'Created (queued for sync)' :
                  method === 'PUT' ? 'Updated (queued for sync)' :
                  'Deleted (queued for sync)';
      return Promise.reject({ offline_queued: true, message: msg, action });
    }
    return promise as Promise<T>;
  }

  setToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    localStorage.removeItem('auth_token');
  }

  // Auth
  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async logout() {
    await this.client.post('/auth/logout');
    this.clearToken();
  }

  async getCurrentUser() {
    return this.client.get('/auth/me');
  }

  // Dashboard
  async getDashboard(): Promise<DashboardStats> {
    const response = await this.client.get('/dashboard');
    return response.data;
  }

  // Students
  async getStudents(params?: any) {
    return this.client.get('/students', { params });
  }

  async getStudent(id: number): Promise<Student> {
    const response = await this.client.get(`/students/${id}`);
    return response.data;
  }

  async createStudent(data: Partial<Student>) {
    return this.client.post('/students', data);
  }

  async updateStudent(id: number, data: Partial<Student>) {
    return this.client.put(`/students/${id}`, data);
  }

  async deleteStudent(id: number) {
    return this.client.delete(`/students/${id}`);
  }

  async getStudentEnrollments(studentId: number) {
    return this.client.get(`/students/${studentId}/enrollments`);
  }

  async getStudentPayments(studentId: number) {
    return this.client.get(`/students/${studentId}/payments`);
  }

  async getStudentAttendance(studentId: number) {
    return this.client.get(`/students/${studentId}/attendance`);
  }

  // Courses
  async getCourses(params?: any) {
    return this.client.get('/courses', { params });
  }

  async getCourse(id: number): Promise<Course> {
    const response = await this.client.get(`/courses/${id}`);
    return response.data;
  }

  async createCourse(data: Partial<Course>) {
    return this.client.post('/courses', data);
  }

  async updateCourse(id: number, data: Partial<Course>) {
    return this.client.put(`/courses/${id}`, data);
  }

  async deleteCourse(id: number) {
    return this.client.delete(`/courses/${id}`);
  }

  async getCourseBatches(courseId: number) {
    return this.client.get(`/courses/${courseId}/batches`);
  }

  // Batches
  async getBatches(params?: any) {
    return this.client.get('/batches', { params });
  }

  async getBatch(id: number): Promise<Batch> {
    const response = await this.client.get(`/batches/${id}`);
    return response.data;
  }

  async createBatch(data: Partial<Batch>) {
    return this.client.post('/batches', data);
  }

  async updateBatch(id: number, data: Partial<Batch>) {
    return this.client.put(`/batches/${id}`, data);
  }

  async deleteBatch(id: number) {
    return this.client.delete(`/batches/${id}`);
  }

  async getBatchStudents(batchId: number) {
    return this.client.get(`/batches/${batchId}/students`);
  }

  async getBatchSchedule(batchId: number) {
    return this.client.get(`/batches/${batchId}/schedule`);
  }

  async transferBatch(batchId: number, data: { target_batch_id: number; student_ids?: number[] }) {
    return this.client.post(`/batches/${batchId}/transfer`, data);
  }

  async mergeBatch(batchId: number, data: { target_batch_id: number }) {
    return this.client.post(`/batches/${batchId}/merge`, data);
  }

  // Teachers
  async getTeachers(params?: any) {
    return this.client.get('/teachers', { params });
  }

  async getTeacher(id: number): Promise<Teacher> {
    const response = await this.client.get(`/teachers/${id}`);
    return response.data;
  }

  async createTeacher(data: Partial<Teacher>) {
    return this.client.post('/teachers', data);
  }

  async updateTeacher(id: number, data: Partial<Teacher>) {
    return this.client.put(`/teachers/${id}`, data);
  }

  async deleteTeacher(id: number) {
    return this.client.delete(`/teachers/${id}`);
  }

  // Enrollments
  async getEnrollments(params?: any) {
    return this.client.get('/enrollments', { params });
  }

  async getEnrollment(id: number): Promise<Enrollment> {
    const response = await this.client.get(`/enrollments/${id}`);
    return response.data;
  }

  async createEnrollment(data: Partial<Enrollment>) {
    return this.client.post('/enrollments', data);
  }

  async updateEnrollment(id: number, data: Partial<Enrollment>) {
    return this.client.put(`/enrollments/${id}`, data);
  }

  async deleteEnrollment(id: number) {
    return this.client.delete(`/enrollments/${id}`);
  }

  // Attendance
  async getAttendances(params?: any) {
    return this.client.get('/attendance', { params });
  }

  async markAttendance(data: Partial<Attendance>) {
    return this.client.post('/attendance', data);
  }

  async markMultipleAttendance(records: Partial<Attendance>[]) {
    return this.client.post('/attendance/mark-multiple', { records });
  }

  async getAttendanceByBatch(batchId: number, date?: string) {
    return this.client.get(`/attendance/batch/${batchId}`, { params: { date } });
  }

  // Payments
  async getPayments(params?: any) {
    return this.client.get('/payments', { params });
  }

  async getPayment(id: number): Promise<Payment> {
    const response = await this.client.get(`/payments/${id}`);
    return response.data;
  }

  async createPayment(data: Partial<Payment>) {
    return this.client.post('/payments', data);
  }

  async updatePayment(id: number, data: Partial<Payment>) {
    return this.client.put(`/payments/${id}`, data);
  }

  async deletePayment(id: number) {
    return this.client.delete(`/payments/${id}`);
  }

  async addPayment(paymentId: number, data: Partial<Payment>) {
    return this.client.post(`/payments/${paymentId}/add-payment`, data);
  }

  async getDuePayments() {
    return this.client.get('/payments/due');
  }

  // Expenses
  async getExpenses(params?: any) {
    return this.client.get('/expenses', { params });
  }

  async getExpense(id: number): Promise<Expense> {
    const response = await this.client.get(`/expenses/${id}`);
    return response.data;
  }

  async createExpense(data: Partial<Expense>) {
    return this.client.post('/expenses', data);
  }

  async updateExpense(id: number, data: Partial<Expense>) {
    return this.client.put(`/expenses/${id}`, data);
  }

  async deleteExpense(id: number) {
    return this.client.delete(`/expenses/${id}`);
  }

  async getExpenseCategories() {
    return this.client.get('/expense-categories');
  }

  async createExpenseCategory(name: string) {
    return this.client.post('/expense-categories', { name });
  }

  async deleteExpenseCategory(id: number) {
    return this.client.delete(`/expense-categories/${id}`);
  }

  // Exams
  async getExams(params?: any) {
    return this.client.get('/exams', { params });
  }

  async getExam(id: number): Promise<Exam> {
    const response = await this.client.get(`/exams/${id}`);
    return response.data;
  }

  async getExamRankList(examId: number) {
    return this.client.get(`/exams/${examId}/rank-list`);
  }

  async createExam(data: Partial<Exam>) {
    return this.client.post('/exams', data);
  }

  async updateExam(id: number, data: Partial<Exam>) {
    return this.client.put(`/exams/${id}`, data);
  }

  async deleteExam(id: number) {
    return this.client.delete(`/exams/${id}`);
  }

  async getExamStudents(examId: number) {
    return this.client.get(`/exams/${examId}/students`);
  }

  async saveExamMarks(examId: number, marks: { student_id: number; marks: number }[]) {
    return this.client.post(`/exams/${examId}/marks`, { marks });
  }

  // Marks
  async getMarks(params?: any) {
    return this.client.get('/marks', { params });
  }

  async saveBulkMarks(examId: number, marks: any[]) {
    return this.client.post('/marks/bulk', { exam_id: examId, marks });
  }

  // Subjects
  async getSubjects(params?: any) {
    return this.client.get('/subjects', { params });
  }

  async getSubject(id: number): Promise<Subject> {
    const response = await this.client.get(`/subjects/${id}`);
    return response.data;
  }

  async createSubject(data: Partial<Subject>) {
    return this.client.post('/subjects', data);
  }

  async updateSubject(id: number, data: Partial<Subject>) {
    return this.client.put(`/subjects/${id}`, data);
  }

  async deleteSubject(id: number) {
    return this.client.delete(`/subjects/${id}`);
  }

  // Study Materials
  async getStudyMaterials(params?: any) {
    return this.client.get('/study-materials', { params });
  }

  async getStudyMaterial(id: number) {
    const response = await this.client.get(`/study-materials/${id}`);
    return response.data;
  }

  async createStudyMaterial(data: Partial<StudyMaterial>) {
    return this.client.post('/study-materials', data);
  }

  async updateStudyMaterial(id: number, data: Partial<StudyMaterial>) {
    return this.client.put(`/study-materials/${id}`, data);
  }

  async deleteStudyMaterial(id: number) {
    return this.client.delete(`/study-materials/${id}`);
  }

  // Roles
  async getRoles() {
    return this.client.get('/roles');
  }

  async getRole(id: number) {
    const response = await this.client.get(`/roles/${id}`);
    return response.data;
  }

  async createRole(data: Partial<Role> & { permission_ids?: number[] }) {
    return this.client.post('/roles', data);
  }

  async updateRole(id: number, data: Partial<Role> & { permission_ids?: number[] }) {
    return this.client.put(`/roles/${id}`, data);
  }

  async deleteRole(id: number) {
    return this.client.delete(`/roles/${id}`);
  }

  // Permissions
  async getPermissions() {
    return this.client.get('/permissions');
  }

  async createPermission(data: Partial<Permission>) {
    return this.client.post('/permissions', data);
  }

  async updatePermission(id: number, data: Partial<Permission>) {
    return this.client.put(`/permissions/${id}`, data);
  }

  async deletePermission(id: number) {
    return this.client.delete(`/permissions/${id}`);
  }

  // Settings
  async getSettings(): Promise<Settings> {
    const response = await this.client.get('/settings');
    return response.data;
  }

  async saveSettings(data: Partial<Settings>) {
    return this.client.post('/settings', data);
  }

  // Notices
  async getNotices(params?: any) {
    return this.client.get('/notices', { params });
  }

  async createNotice(data: Partial<Notice>) {
    return this.client.post('/notices', data);
  }

  async updateNotice(id: number, data: Partial<Notice>) {
    return this.client.put(`/notices/${id}`, data);
  }

  async deleteNotice(id: number) {
    return this.client.delete(`/notices/${id}`);
  }

  // Notifications
  async getNotifications(params?: any) {
    return this.client.get('/notifications', { params });
  }

  async getUnreadNotificationCount() {
    const res = await this.client.get('/notifications/unread-count');
    return res.data;
  }

  async markAllNotificationsRead() {
    return this.client.post('/notifications/mark-all-read');
  }

  async markNotificationRead(id: number) {
    return this.client.patch(`/notifications/${id}/read`);
  }

  async deleteNotification(id: number) {
    return this.client.delete(`/notifications/${id}`);
  }

  // Academic Calendar
  async getAcademicCalendars(params?: any) {
    return this.client.get('/academic-calendars', { params });
  }

  async createAcademicCalendar(data: Partial<AcademicCalendar>) {
    return this.client.post('/academic-calendars', data);
  }

  async updateAcademicCalendar(id: number, data: Partial<AcademicCalendar>) {
    return this.client.put(`/academic-calendars/${id}`, data);
  }

  async deleteAcademicCalendar(id: number) {
    return this.client.delete(`/academic-calendars/${id}`);
  }

  // Teacher Attendance
  async getTeacherAttendances(params?: any) {
    return this.client.get('/teacher-attendances', { params });
  }

  async markTeacherAttendance(data: { teacher_id: number; date: string; present: boolean; status?: string; remarks?: string }) {
    return this.client.post('/teacher-attendances', data);
  }

  async bulkTeacherAttendance(records: { teacher_id: number; date: string; present: boolean; status?: string }[]) {
    return this.client.post('/teacher-attendances/bulk', { records });
  }

  // Teacher Leaves
  async getTeacherLeaves(params?: any) {
    return this.client.get('/teacher-leaves', { params });
  }

  async createTeacherLeave(data: Partial<TeacherLeave>) {
    return this.client.post('/teacher-leaves', data);
  }

  async approveTeacherLeave(id: number) {
    return this.client.post(`/teacher-leaves/${id}/approve`);
  }

  async rejectTeacherLeave(id: number) {
    return this.client.post(`/teacher-leaves/${id}/reject`);
  }

  // Student Documents
  async getStudentDocuments(params?: any) {
    return this.client.get('/student-documents', { params });
  }

  async uploadStudentDocument(formData: FormData) {
    return this.client.post('/student-documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  }

  async deleteStudentDocument(id: number) {
    return this.client.delete(`/student-documents/${id}`);
  }

  downloadStudentDocument(id: number) {
    this.client.get(`/student-documents/${id}/download`, { responseType: 'blob' }).then(res => {
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `document-${id}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Schedules
  async getSchedules(params?: any) {
    return this.client.get('/schedules', { params });
  }

  async createSchedule(data: Partial<Schedule>) {
    return this.client.post('/schedules', data);
  }

  async updateSchedule(id: number, data: Partial<Schedule>) {
    return this.client.put(`/schedules/${id}`, data);
  }

  async deleteSchedule(id: number) {
    return this.client.delete(`/schedules/${id}`);
  }

  // Users
  async getUsers(params?: any) {
    return this.client.get('/users', { params });
  }

  async getUser(id: number) {
    const response = await this.client.get(`/users/${id}`);
    return response.data;
  }

  async updateUserRoles(userId: number, roleIds: number[]) {
    return this.client.put(`/users/${userId}/roles`, { role_ids: roleIds });
  }

  // Audit Logs
  async getAuditLogs(params?: any) {
    return this.client.get('/audit-logs', { params });
  }

  async getAuditLog(id: number) {
    return this.client.get(`/audit-logs/${id}`);
  }

  async getAuditModels() {
    return this.client.get('/audit-logs/models');
  }

  exportAuditLogs(params?: any) {
    const url = params
      ? `/audit-logs/export?${new URLSearchParams(params).toString()}`
      : '/audit-logs/export';
    this.client.get(url, { responseType: 'blob' }).then(res => {
      const blob = new Blob([res.data], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `audit_log_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
}

export const api = new ApiClient();
export default api;
