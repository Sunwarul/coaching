import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'

const routes = [
  { path: '/', component: Login },
  { path: '/dashboard', component: Dashboard },
  { path: '/students', component: () => import('../views/Students.vue') },
  { path: '/courses', component: () => import('../views/Courses.vue') },
  { path: '/batches', component: () => import('../views/Batches.vue') },
  { path: '/teachers', component: () => import('../views/Teachers.vue') },
  { path: '/enrollments', component: () => import('../views/Enrollments.vue') },
  { path: '/attendance', component: () => import('../views/Attendance.vue') },
  { path: '/payments', component: () => import('../views/Payments.vue') },
  { path: '/expenses', component: () => import('../views/Expenses.vue') },
  { path: '/exams', component: () => import('../views/Exams.vue') },
  { path: '/reports', component: () => import('../views/Reports.vue') },
  { path: '/settings', component: () => import('../views/Settings.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router