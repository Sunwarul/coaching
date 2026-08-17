import { create } from 'zustand';
import type { StudentProfile } from './types';
import { studentApi } from './api';

interface StudentAuthState {
  student: StudentProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (student: StudentProfile, token: string) => void;
  logout: () => void;
}

export const useStudentAuth = create<StudentAuthState>((set) => ({
  student: JSON.parse(localStorage.getItem('student_user') || 'null'),
  token: localStorage.getItem('student_token'),
  isAuthenticated: !!localStorage.getItem('student_token'),

  setAuth: (student, token) => {
    localStorage.setItem('student_token', token);
    localStorage.setItem('student_user', JSON.stringify(student));
    set({ student, token, isAuthenticated: true });
  },

  logout: () => {
    studentApi.logout().catch(() => {});
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    set({ student: null, token: null, isAuthenticated: false });
  },
}));