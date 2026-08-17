<template>
  <div class="dashboard max-w-7xl mx-auto">
    <div class="page-header mb-8">
      <h1 class="text-2xl font-bold text-slate-800 mb-1">Dashboard</h1>
      <p class="text-slate-500">Overview of your coaching center</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8" v-if="stats">
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-indigo-500 to-purple-600">
          <i class="pi pi-users"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Total Students</h3>
          <p class="text-2xl font-bold text-slate-800">{{ stats.total_students }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-pink-500 to-rose-500">
          <i class="pi pi-calendar"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Total Batches</h3>
          <p class="text-2xl font-bold text-slate-800">{{ stats.total_batches }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-cyan-500 to-teal-400">
          <i class="pi pi-wallet"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Today's Collection</h3>
          <p class="text-2xl font-bold text-slate-800">৳ {{ formatNumber(stats.today_collection) }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-green-400 to-emerald-400">
          <i class="pi pi-chart-line"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Monthly Collection</h3>
          <p class="text-2xl font-bold text-slate-800">৳ {{ formatNumber(stats.monthly_collection) }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-amber-500 to-yellow-400">
          <i class="pi pi-credit-card"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Monthly Expenses</h3>
          <p class="text-2xl font-bold text-slate-800">৳ {{ formatNumber(stats.monthly_expenses) }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-teal-200 to-cyan-200">
          <i class="pi pi-arrow-up"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Net Income</h3>
          <p class="text-2xl font-bold" :class="stats.net_income >= 0 ? 'text-emerald-500' : 'text-red-600'">
            ৳ {{ formatNumber(stats.net_income) }}
          </p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-rose-400 to-pink-300">
          <i class="pi pi-exclamation-triangle"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Due Students</h3>
          <p class="text-2xl font-bold text-slate-800">{{ stats.due_students }}</p>
        </div>
      </div>
      
      <div class="stat-card bg-white p-5 rounded-xl shadow-sm flex items-center gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
        <div class="stat-icon w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl bg-gradient-to-br from-indigo-500 to-purple-600">
          <i class="pi pi-clock"></i>
        </div>
        <div class="stat-content">
          <h3 class="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">Attendance</h3>
          <p class="text-2xl font-bold text-slate-800">{{ stats.attendance_percentage }}%</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
      <Card class="recent-payments-card lg:col-span-2">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-credit-card text-indigo-500"></i>
            Recent Payments
          </div>
        </template>
        <template #content>
          <DataTable :value="recentPayments" :rows="5" stripedRows class="payments-table">
            <Column field="student.name" header="Student"></Column>
            <Column field="paid_amount" header="Amount">
              <template #body="{ data }">
                ৳ {{ formatNumber(data.paid_amount) }}
              </template>
            </Column>
            <Column field="payment_date" header="Date"></Column>
            <Column field="payment_method" header="Method"></Column>
          </DataTable>
          <div v-if="!recentPayments.length" class="empty-state text-center py-8 text-slate-400">
            No recent payments
          </div>
        </template>
      </Card>

      <Card class="recent-students-card">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-users text-indigo-500"></i>
            Recent Students
          </div>
        </template>
        <template #content>
          <div class="student-list flex flex-col">
            <div v-for="student in recentStudents" :key="student.id" class="student-item flex items-center gap-3 py-3 border-b border-slate-200 last:border-0">
              <div class="student-avatar w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm">
                <i class="pi pi-user"></i>
              </div>
              <div class="student-info flex flex-col">
                <strong class="text-slate-800 text-sm">{{ student.name }}</strong>
                <span class="text-slate-500 text-xs">{{ student.phone }}</span>
              </div>
            </div>
            <div v-if="!recentStudents.length" class="empty-state text-center py-8 text-slate-400">
              No recent students
            </div>
          </div>
        </template>
      </Card>
    </div>

    <Card class="monthly-overview-card">
      <template #title>
        <div class="card-title flex items-center gap-2 text-base">
          <i class="pi pi-chart-bar text-indigo-500"></i>
          Monthly Overview
        </div>
      </template>
      <template #content>
        <DataTable :value="monthlyData" stripedRows class="monthly-table">
          <Column field="month" header="Month"></Column>
          <Column field="income" header="Income">
            <template #body="{ data }">
              <span class="text-emerald-600 font-semibold">৳ {{ formatNumber(data.income) }}</span>
            </template>
          </Column>
          <Column field="expense" header="Expense">
            <template #body="{ data }">
              <span class="text-red-600 font-semibold">৳ {{ formatNumber(data.expense) }}</span>
            </template>
          </Column>
          <Column header="Net">
            <template #body="{ data }">
              <span :class="data.income - data.expense >= 0 ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'">
                ৳ {{ formatNumber(data.income - data.expense) }}
              </span>
            </template>
          </Column>
        </DataTable>
        <div v-if="!monthlyData.length" class="empty-state text-center py-8 text-slate-400">
          No monthly data available
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const toast = useToast()
const stats = ref(null)
const recentPayments = ref([])
const recentStudents = ref([])
const monthlyData = ref([])
const loading = ref(true)

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-BD').format(num || 0)
}

onMounted(async () => {
  try {
    const response = await axios.get('/dashboard')
    stats.value = response.data.stats
    recentPayments.value = response.data.recent_payments || []
    recentStudents.value = response.data.recent_students || []
    monthlyData.value = response.data.monthly_data || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load dashboard data.', life: 4000 })
  } finally {
    loading.value = false
  }
})
</script>