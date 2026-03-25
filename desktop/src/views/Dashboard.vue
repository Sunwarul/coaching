<template>
  <div class="dashboard">
    <h1>Dashboard</h1>
    
    <div class="stats-grid" v-if="stats">
      <div class="stat-card">
        <h3>Total Students</h3>
        <p class="stat-value">{{ stats.total_students }}</p>
      </div>
      <div class="stat-card">
        <h3>Total Batches</h3>
        <p class="stat-value">{{ stats.total_batches }}</p>
      </div>
      <div class="stat-card">
        <h3>Today's Collection</h3>
        <p class="stat-value">৳ {{ stats.today_collection }}</p>
      </div>
      <div class="stat-card">
        <h3>Monthly Collection</h3>
        <p class="stat-value">৳ {{ stats.monthly_collection }}</p>
      </div>
      <div class="stat-card">
        <h3>Monthly Expenses</h3>
        <p class="stat-value">৳ {{ stats.monthly_expenses }}</p>
      </div>
      <div class="stat-card">
        <h3>Net Income</h3>
        <p class="stat-value">৳ {{ stats.net_income }}</p>
      </div>
      <div class="stat-card">
        <h3>Due Students</h3>
        <p class="stat-value">{{ stats.due_students }}</p>
      </div>
      <div class="stat-card">
        <h3>Attendance</h3>
        <p class="stat-value">{{ stats.attendance_percentage }}%</p>
      </div>
    </div>
    
    <div class="recent-section">
      <div class="recent-payments">
        <h2>Recent Payments</h2>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payment in recentPayments" :key="payment.id">
              <td>{{ payment.student?.name }}</td>
              <td>৳ {{ payment.paid_amount }}</td>
              <td>{{ payment.payment_date }}</td>
              <td>{{ payment.payment_method }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="recent-students">
        <h2>Recent Students</h2>
        <ul>
          <li v-for="student in recentStudents" :key="student.id">
            <strong>{{ student.name }}</strong>
            <span>{{ student.phone }}</span>
          </li>
        </ul>
      </div>
    </div>
    
    <div class="chart-section">
      <h2>Monthly Overview</h2>
      <table>
        <thead>
          <tr>
            <th>Month</th>
            <th>Income</th>
            <th>Expense</th>
            <th>Net</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="data in monthlyData" :key="data.month">
            <td>{{ data.month }}</td>
            <td>৳ {{ data.income }}</td>
            <td>৳ {{ data.expense }}</td>
            <td :class="data.income - data.expense >= 0 ? 'positive' : 'negative'">
              ৳ {{ data.income - data.expense }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const stats = ref(null)
const recentPayments = ref([])
const recentStudents = ref([])
const monthlyData = ref([])

onMounted(async () => {
  try {
    const response = await axios.get('/dashboard')
    stats.value = response.data.stats
    recentPayments.value = response.data.recent_payments
    recentStudents.value = response.data.recent_students
    monthlyData.value = response.data.monthly_data
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  }
})
</script>

<style scoped>
.dashboard h1 {
  margin-bottom: 30px;
  color: #1f2937;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-card h3 {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
}

.recent-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.recent-payments, .recent-students {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.recent-payments h2, .recent-students h2, .chart-section h2 {
  margin-bottom: 20px;
  color: #1f2937;
  font-size: 18px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

th {
  color: #6b7280;
  font-weight: 500;
  font-size: 14px;
}

.positive {
  color: #10b981;
}

.negative {
  color: #dc2626;
}

.recent-students ul {
  list-style: none;
}

.recent-students li {
  padding: 12px 0;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
}

.recent-students li strong {
  color: #1f2937;
}

.recent-students li span {
  color: #6b7280;
}

.chart-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>