<template>
  <div class="page">
    <h1>Reports & Analytics</h1>

    <div class="report-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id" 
        :class="['tab-btn', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        {{ tab.name }}
      </button>
    </div>

    <div v-if="activeTab === 'financial'" class="report-content">
      <h2>Financial Report</h2>
      <div class="date-range">
        <input v-model="startDate" type="date" />
        <input v-model="endDate" type="date" />
        <button class="btn-primary" @click="loadFinancialReport">Generate</button>
      </div>
      
      <div class="summary-cards">
        <div class="card">
          <h3>Total Income</h3>
          <p class="income">৳ {{ financialReport.totalIncome }}</p>
        </div>
        <div class="card">
          <h3>Total Expense</h3>
          <p class="expense">৳ {{ financialReport.totalExpense }}</p>
        </div>
        <div class="card">
          <h3>Net Profit</h3>
          <p :class="financialReport.netProfit >= 0 ? 'income' : 'expense'">
            ৳ {{ financialReport.netProfit }}
          </p>
        </div>
      </div>

      <div class="table-container">
        <h3>Monthly Summary</h3>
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
            <tr v-for="item in financialReport.monthlyData" :key="item.month">
              <td>{{ item.month }}</td>
              <td>৳ {{ item.income }}</td>
              <td>৳ {{ item.expense }}</td>
              <td :class="item.income - item.expense >= 0 ? 'income' : 'expense'">
                ৳ {{ item.income - item.expense }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="activeTab === 'students'" class="report-content">
      <h2>Student Report</h2>
      <div class="stats-grid">
        <div class="card">
          <h3>Total Students</h3>
          <p>{{ studentReport.total }}</p>
        </div>
        <div class="card">
          <h3>Active Students</h3>
          <p>{{ studentReport.active }}</p>
        </div>
        <div class="card">
          <h3>Due Students</h3>
          <p>{{ studentReport.due }}</p>
        </div>
        <div class="card">
          <h3>New This Month</h3>
          <p>{{ studentReport.newThisMonth }}</p>
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'attendance'" class="report-content">
      <h2>Attendance Report</h2>
      <div class="filters">
        <select v-model="attendanceBatch" @change="loadAttendanceReport">
          <option value="">Select Batch</option>
          <option v-for="batch in batches" :key="batch.id" :value="batch.id">
            {{ batch.name }}
          </option>
        </select>
        <input v-model="attendanceMonth" type="month" @change="loadAttendanceReport" />
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Late</th>
              <th>Percentage</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in attendanceReport" :key="item.student_id">
              <td>{{ item.student?.name }}</td>
              <td>{{ item.present }}</td>
              <td>{{ item.absent }}</td>
              <td>{{ item.late }}</td>
              <td :class="item.percentage >= 75 ? 'income' : 'expense'">
                {{ item.percentage }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="activeTab === 'exams'" class="report-content">
      <h2>Exam Results Report</h2>
      <div class="filters">
        <select v-model="examBatch" @change="loadExamReport">
          <option value="">Select Batch</option>
          <option v-for="batch in batches" :key="batch.id" :value="batch.id">
            {{ batch.name }}
          </option>
        </select>
      </div>

      <div v-for="exam in examReport" :key="exam.id" class="exam-result">
        <h3>{{ exam.title }} - {{ exam.type }}</h3>
        <p>Date: {{ exam.exam_date }} | Total Marks: {{ exam.total_mark }}</p>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Marks</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mark in exam.marks" :key="mark.id">
              <td>{{ mark.student?.name }}</td>
              <td>{{ mark.mark }}</td>
              <td>{{ getGrade(mark.mark, exam.total_mark) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const activeTab = ref('financial')
const tabs = [
  { id: 'financial', name: 'Financial' },
  { id: 'students', name: 'Students' },
  { id: 'attendance', name: 'Attendance' },
  { id: 'exams', name: 'Exam Results' }
]

const startDate = ref('')
const endDate = ref('')
const financialReport = ref({ totalIncome: 0, totalExpense: 0, netProfit: 0, monthlyData: [] })
const studentReport = ref({ total: 0, active: 0, due: 0, newThisMonth: 0 })

const batches = ref([])
const attendanceBatch = ref('')
const attendanceMonth = ref(new Date().toISOString().slice(0, 7))
const attendanceReport = ref([])

const examBatch = ref('')
const examReport = ref([])

const loadFinancialReport = async () => {
  try {
    const params = new URLSearchParams()
    if (startDate.value) params.append('start_date', startDate.value)
    if (endDate.value) params.append('end_date', endDate.value)
    
    const [paymentsRes, expensesRes] = await Promise.all([
      axios.get(`/payments?${params}`),
      axios.get(`/expenses?${params}`)
    ])
    
    const totalIncome = paymentsRes.data.data.reduce((sum, p) => sum + p.paid_amount, 0)
    const totalExpense = expensesRes.data.data.reduce((sum, e) => sum + e.amount, 0)
    
    financialReport.value = {
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      monthlyData: []
    }
  } catch (error) {
    console.error('Failed to load financial report:', error)
  }
}

const loadStudentReport = async () => {
  try {
    const response = await axios.get('/dashboard')
    studentReport.value = {
      total: response.data.stats.total_students,
      active: response.data.stats.total_students,
      due: response.data.stats.due_students || 0,
      newThisMonth: response.data.recent_students?.length || 0
    }
  } catch (error) {
    console.error('Failed to load student report:', error)
  }
}

const loadAttendanceReport = async () => {
  if (!attendanceBatch.value) return
  try {
    const response = await axios.get(`/attendance?batch_id=${attendanceBatch.value}`)
    const records = response.data.data
    
    const studentMap = {}
    records.forEach(record => {
      if (!studentMap[record.student_id]) {
        studentMap[record.student_id] = {
          student: record.student,
          present: 0,
          absent: 0,
          late: 0
        }
      }
      if (record.status === 'present') studentMap[record.student_id].present++
      else if (record.status === 'absent') studentMap[record.student_id].absent++
      else if (record.status === 'late') studentMap[record.student_id].late++
    })
    
    attendanceReport.value = Object.entries(studentMap).map(([id, data]) => ({
      student_id: id,
      ...data,
      percentage: Math.round((data.present / (data.present + data.absent + data.late)) * 100) || 0
    }))
  } catch (error) {
    console.error('Failed to load attendance report:', error)
  }
}

const loadExamReport = async () => {
  if (!examBatch.value) return
  try {
    const response = await axios.get(`/exams?batch_id=${examBatch.value}`)
    examReport.value = response.data.data
  } catch (error) {
    console.error('Failed to load exam report:', error)
  }
}

const getGrade = (mark, total) => {
  const percentage = (mark / total) * 100
  if (percentage >= 90) return 'A+'
  if (percentage >= 80) return 'A'
  if (percentage >= 70) return 'A-'
  if (percentage >= 60) return 'B'
  if (percentage >= 50) return 'C'
  if (percentage >= 40) return 'D'
  return 'F'
}

const fetchBatches = async () => {
  try {
    const response = await axios.get('/batches')
    batches.value = response.data
  } catch (error) {
    console.error('Failed to fetch batches:', error)
  }
}

onMounted(() => {
  fetchBatches()
  loadFinancialReport()
  loadStudentReport()
})
</script>

<style scoped>
h1 {
  color: #1f2937;
  font-size: 24px;
  margin-bottom: 20px;
}

.report-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 10px;
}

.tab-btn {
  padding: 10px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  border-radius: 6px;
}

.tab-btn.active {
  background: #3b82f6;
  color: white;
}

.report-content h2 {
  color: #1f2937;
  margin-bottom: 20px;
}

.date-range, .filters {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.date-range input, .filters input, .filters select {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}

.summary-cards, .stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card h3 {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 8px;
}

.card p {
  font-size: 28px;
  font-weight: 700;
}

.income { color: #10b981; }
.expense { color: #dc2626; }

.table-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.table-container h3 {
  margin-bottom: 15px;
  color: #1f2937;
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
  background: #f9fafb;
  color: #6b7280;
  font-weight: 600;
  font-size: 14px;
}

.exam-result {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.exam-result h3 {
  color: #1f2937;
  margin-bottom: 5px;
}

.exam-result p {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 15px;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary:hover { background: #2563eb; }
</style>