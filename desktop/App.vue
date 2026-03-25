<template>
  <div id="app">
    <div v-if="!isAuthenticated" class="login-container">
      <Login @login="handleLogin" />
    </div>
    <div v-else class="app-container">
      <aside class="sidebar">
        <div class="logo">
          <h2>Coaching MIS</h2>
        </div>
        <nav>
          <router-link to="/dashboard">Dashboard</router-link>
          <router-link to="/students">Students</router-link>
          <router-link to="/courses">Courses</router-link>
          <router-link to="/batches">Batches</router-link>
          <router-link to="/teachers">Teachers</router-link>
          <router-link to="/enrollments">Enrollments</router-link>
          <router-link to="/attendance">Attendance</router-link>
          <router-link to="/payments">Payments</router-link>
          <router-link to="/expenses">Expenses</router-link>
          <router-link to="/exams">Exams</router-link>
          <router-link to="/reports">Reports</router-link>
          <router-link to="/settings">Settings</router-link>
          <a @click="logout" href="#">Logout</a>
        </nav>
      </aside>
      <main class="main-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Login from './src/views/Login.vue'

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
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f3f4f6;
}

.app-container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  background: #1f2937;
  color: white;
  padding: 20px;
}

.sidebar .logo {
  padding: 20px 0;
  border-bottom: 1px solid #374151;
  margin-bottom: 20px;
}

.sidebar nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sidebar nav a {
  color: #d1d5db;
  text-decoration: none;
  padding: 12px 15px;
  border-radius: 6px;
  transition: background 0.2s;
}

.sidebar nav a:hover,
.sidebar nav a.router-link-active {
  background: #374151;
  color: white;
}

.main-content {
  flex: 1;
  padding: 30px;
  background: #f9fafb;
  overflow-y: auto;
}
</style>