import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', component: Login },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/students', component: () => import('../views/Students.vue'), meta: { requiresAuth: true } },
  { path: '/courses', component: () => import('../views/Courses.vue'), meta: { requiresAuth: true } },
  { path: '/batches', component: () => import('../views/Batches.vue'), meta: { requiresAuth: true } },
  { path: '/teachers', component: () => import('../views/Teachers.vue'), meta: { requiresAuth: true } },
  { path: '/enrollments', component: () => import('../views/Enrollments.vue'), meta: { requiresAuth: true } },
  { path: '/attendance', component: () => import('../views/Attendance.vue'), meta: { requiresAuth: true } },
  { path: '/payments', component: () => import('../views/Payments.vue'), meta: { requiresAuth: true } },
  { path: '/expenses', component: () => import('../views/Expenses.vue'), meta: { requiresAuth: true } },
  { path: '/exams', component: () => import('../views/Exams.vue'), meta: { requiresAuth: true } },
  { path: '/reports', component: () => import('../views/Reports.vue'), meta: { requiresAuth: true } },
  { path: '/settings', component: () => import('../views/Settings.vue'), meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router