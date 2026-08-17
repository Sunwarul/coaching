import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type {
  Student,
  Course,
  Batch,
  Teacher,
  Enrollment,
  Attendance,
  Payment,
  Expense,
  ExpenseCategory,
  Exam,
  Mark,
  DashboardStats,
  Settings,
} from '@coaching/types';

const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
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

  // Settings
  async getSettings(): Promise<Settings> {
    const response = await this.client.get('/settings');
    return response.data;
  }

  async saveSettings(data: Partial<Settings>) {
    return this.client.post('/settings', data);
  }
}

export const api = new ApiClient();
export default api;