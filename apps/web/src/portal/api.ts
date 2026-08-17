import axios, { AxiosInstance } from 'axios';
import type {
  StudentProfile,
  StudentAttendance,
  StudentPayment,
  StudentResult,
  StudentNotice,
  StudentStats,
  StudentEnrich,
} from './types';

const BASE = '/api';

function createClient(token?: string | null) {
  const client = axios.create({
    baseURL: BASE,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  client.interceptors.response.use(r => r, async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('student_token');
      localStorage.removeItem('student_user');
      window.location.href = '/portal/login';
    }
    return Promise.reject(error);
  });
  return client;
}

const defaultClient = createClient(localStorage.getItem('student_token'));

export const studentApi = {
  login(identifier: string, password: string) {
    return defaultClient.post('/student/login', { identifier, password });
  },

  logout() {
    return defaultClient.post('/student/logout');
  },

  getMe() {
    return defaultClient.get<{ student: StudentProfile }>('/student/me');
  },

  getProfile() {
    return defaultClient.get<StudentEnrich>('/student/profile').then(r => r.data);
  },

  getAttendance(params?: { from?: string; to?: string; month?: number; year?: number }) {
    return defaultClient.get<{ data: StudentAttendance[] }>('/student/attendance', { params }).then(r => r.data);
  },

  getPayments() {
    return defaultClient.get<{ data: StudentPayment[] }>('/student/payments').then(r => r.data);
  },

  getResults() {
    return defaultClient.get<{ data: StudentResult[] }>('/student/results').then(r => r.data);
  },

  getNotices() {
    return defaultClient.get<StudentNotice[]>('/student/notices').then(r => r.data);
  },

  downloadGradeCard() {
    return defaultClient.get('/student/grade-card', { responseType: 'blob' }).then(res => {
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GradeCard-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  },
};