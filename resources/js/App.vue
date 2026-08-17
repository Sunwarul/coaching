<template>
  <div class="min-h-screen bg-surface-50">
    <Toast />
    <ConfirmDialog />
    <div v-if="!isAuthenticated" class="login-wrapper">
      <Login @login="handleLogin" />
    </div>
    <div v-else class="app-layout flex min-h-screen">
      <aside class="sidebar w-64 bg-gradient-to-b from-slate-800 to-slate-900 text-white p-4 flex flex-col fixed h-screen overflow-y-auto">
        <div class="logo-section flex items-center gap-3 pb-4 px-2 border-b border-white/10 mb-6">
          <i class="pi pi-book text-2xl"></i>
          <h2 class="text-lg font-semibold">Coaching MIS</h2>
        </div>
        <nav class="nav-menu flex flex-col gap-1 flex-1">
          <router-link to="/dashboard" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-home w-5"></i>
            <span>Dashboard</span>
          </router-link>
          <router-link to="/students" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-users w-5"></i>
            <span>Students</span>
          </router-link>
          <router-link to="/courses" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-book w-5"></i>
            <span>Courses</span>
          </router-link>
          <router-link to="/batches" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-calendar w-5"></i>
            <span>Batches</span>
          </router-link>
          <router-link to="/teachers" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-id-card w-5"></i>
            <span>Teachers</span>
          </router-link>
          <router-link to="/enrollments" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-check-circle w-5"></i>
            <span>Enrollments</span>
          </router-link>
          <router-link to="/attendance" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-clock w-5"></i>
            <span>Attendance</span>
          </router-link>
          <router-link to="/payments" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-credit-card w-5"></i>
            <span>Payments</span>
          </router-link>
          <router-link to="/expenses" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-wallet w-5"></i>
            <span>Expenses</span>
          </router-link>
          <router-link to="/exams" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-file-edit w-5"></i>
            <span>Exams</span>
          </router-link>
          <router-link to="/reports" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-chart-bar w-5"></i>
            <span>Reports</span>
          </router-link>
          <router-link to="/settings" class="nav-item flex items-center gap-3 px-4 py-3 text-slate-300 rounded-lg transition-all duration-200 hover:bg-white/10 hover:text-white text-sm">
            <i class="pi pi-cog w-5"></i>
            <span>Settings</span>
          </router-link>
          <a @click="logout" href="#" class="nav-item logout flex items-center gap-3 px-4 py-3 text-red-400 rounded-lg transition-all duration-200 hover:bg-red-500/20 mt-auto text-sm">
            <i class="pi pi-sign-out w-5"></i>
            <span>Logout</span>
          </a>
        </nav>
      </aside>
      <main class="main-content flex-1 ml-64 p-8 bg-slate-50 min-h-screen">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'
import Login from './views/Login.vue'

const router = useRouter()
const isAuthenticated = ref(false)

onMounted(() => {
  const token = localStorage.getItem('token')
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    isAuthenticated.value = true
    router.push('/dashboard')
  }
})

const handleLogin = (token) => {
  localStorage.setItem('token', token)
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
  isAuthenticated.value = true
  router.push('/dashboard')
}

const logout = () => {
  localStorage.removeItem('token')
  delete axios.defaults.headers.common['Authorization']
  isAuthenticated.value = false
  router.push('/')
}
</script>

<style>
.router-link-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white !important;
}
</style>