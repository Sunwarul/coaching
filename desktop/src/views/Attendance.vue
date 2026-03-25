<template>
  <div class="page">
    <div class="page-header">
      <h1>Attendance Management</h1>
    </div>

    <div class="attendance-controls">
      <div class="control-group">
        <label>Select Batch</label>
        <select v-model="selectedBatch" @change="loadStudents">
          <option value="">Select Batch</option>
          <option v-for="batch in batches" :key="batch.id" :value="batch.id">
            {{ batch.name }} - {{ batch.course?.name }}
          </option>
        </select>
      </div>
      <div class="control-group">
        <label>Date</label>
        <input v-model="selectedDate" type="date" @change="loadStudents" />
      </div>
      <button class="btn-primary" @click="markAllPresent" :disabled="!selectedBatch">Mark All Present</button>
      <button class="btn-success" @click="saveAttendance" :disabled="!selectedBatch">Save Attendance</button>
    </div>

    <div v-if="selectedBatch && students.length" class="attendance-grid">
      <div class="student-card" v-for="student in students" :key="student.id">
        <div class="student-info">
          <strong>{{ student.name }}</strong>
          <span>{{ student.student_id }}</span>
        </div>
        <div class="attendance-actions">
          <button 
            :class="['att-btn', 'present', { active: attendanceRecords[student.id] === 'present' }]"
            @click="setAttendance(student.id, 'present')"
          >Present</button>
          <button 
            :class="['att-btn', 'absent', { active: attendanceRecords[student.id] === 'absent' }]"
            @click="setAttendance(student.id, 'absent')"
          >Absent</button>
          <button 
            :class="['att-btn', 'late', { active: attendanceRecords[student.id] === 'late' }]"
            @click="setAttendance(student.id, 'late')"
          >Late</button>
          <button 
            :class="['att-btn', 'excused', { active: attendanceRecords[student.id] === 'excused' }]"
            @click="setAttendance(student.id, 'excused')"
          >Excused</button>
        </div>
      </div>
    </div>

    <div v-else-if="selectedBatch" class="no-students">
      <p>No students enrolled in this batch</p>
    </div>

    <div class="attendance-history">
      <h2>Attendance History</h2>
      <div class="filters">
        <select v-model="historyBatch" @change="loadHistory">
          <option value="">All Batches</option>
          <option v-for="batch in batches" :key="batch.id" :value="batch.id">
            {{ batch.name }}
          </option>
        </select>
        <input v-model="historyDate" type="date" @change="loadHistory" />
      </div>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Batch</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in history.data" :key="record.id">
            <td>{{ record.date }}</td>
            <td>{{ record.student?.student_id }}</td>
            <td>{{ record.student?.name }}</td>
            <td>{{ record.batch?.name }}</td>
            <td>
              <span :class="['status-badge', record.status]">
                {{ record.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="pagination">
        <button :disabled="!history.prev_page_url" @click="changeHistoryPage(history.current_page - 1)">Prev</button>
        <span>Page {{ history.current_page }}</span>
        <button :disabled="!history.next_page_url" @click="changeHistoryPage(history.current_page + 1)">Next</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const batches = ref([])
const selectedBatch = ref('')
const selectedDate = ref(new Date().toISOString().split('T')[0])
const students = ref([])
const attendanceRecords = ref({})

const history = ref({ data: [], current_page: 1 })
const historyBatch = ref('')
const historyDate = ref('')

const fetchBatches = async () => {
  try {
    const response = await axios.get('/batches')
    batches.value = response.data
  } catch (error) {
    console.error('Failed to fetch batches:', error)
  }
}

const loadStudents = async () => {
  if (!selectedBatch.value) {
    students.value = []
    return
  }
  try {
    const response = await axios.get(`/batches/${selectedBatch.value}/students`)
    students.value = response.data.map(e => e.student)
    await loadExistingAttendance()
  } catch (error) {
    console.error('Failed to load students:', error)
    students.value = []
  }
}

const loadExistingAttendance = async () => {
  try {
    const response = await axios.get(`/attendance?batch_id=${selectedBatch.value}&date=${selectedDate.value}`)
    const records = response.data.data
    attendanceRecords.value = {}
    records.forEach(record => {
      attendanceRecords.value[record.student_id] = record.status
    })
  } catch (error) {
    console.error('Failed to load existing attendance:', error)
  }
}

const setAttendance = (studentId, status) => {
  attendanceRecords.value[studentId] = status
}

const markAllPresent = () => {
  students.value.forEach(student => {
    attendanceRecords.value[student.id] = 'present'
  })
}

const saveAttendance = async () => {
  const attendances = students.value.map(student => ({
    student_id: student.id,
    status: attendanceRecords.value[student.id] || 'present'
  }))

  try {
    await axios.post('/attendance/mark-multiple', {
      batch_id: selectedBatch.value,
      date: selectedDate.value,
      attendances
    })
    alert('Attendance saved successfully!')
    loadHistory()
  } catch (error) {
    console.error('Failed to save attendance:', error)
    alert('Failed to save attendance')
  }
}

const loadHistory = async () => {
  try {
    const params = new URLSearchParams()
    if (historyBatch.value) params.append('batch_id', historyBatch.value)
    if (historyDate.value) params.append('date', historyDate.value)
    const response = await axios.get(`/attendance?${params}`)
    history.value = response.data
  } catch (error) {
    console.error('Failed to load history:', error)
  }
}

const changeHistoryPage = (page) => {
  const params = new URLSearchParams()
  if (historyBatch.value) params.append('batch_id', historyBatch.value)
  if (historyDate.value) params.append('date', historyDate.value)
  axios.get(`/attendance?page=${page}&${params}`).then(res => history.value = res.data)
}

onMounted(() => {
  fetchBatches()
  loadHistory()
})
</script>

<style scoped>
.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  color: #1f2937;
  font-size: 24px;
}

.attendance-controls {
  display: flex;
  gap: 15px;
  align-items: flex-end;
  margin-bottom: 30px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.control-group label {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.control-group select, .control-group input {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  min-width: 200px;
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

.btn-primary:hover:not(:disabled) { background: #2563eb; }
.btn-primary:disabled { background: #d1d5db; cursor: not-allowed; }

.btn-success {
  background: #10b981;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.btn-success:hover:not(:disabled) { background: #059669; }

.attendance-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
  margin-bottom: 40px;
}

.student-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.student-info {
  margin-bottom: 15px;
}

.student-info strong {
  display: block;
  color: #1f2937;
  font-size: 16px;
}

.student-info span {
  color: #6b7280;
  font-size: 14px;
}

.attendance-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.att-btn {
  padding: 8px 16px;
  border: 2px solid;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-weight: 500;
  font-size: 13px;
}

.att-btn.present { border-color: #10b981; color: #10b981; }
.att-btn.present.active { background: #10b981; color: white; }

.att-btn.absent { border-color: #dc2626; color: #dc2626; }
.att-btn.absent.active { background: #dc2626; color: white; }

.att-btn.late { border-color: #f59e0b; color: #f59e0b; }
.att-btn.late.active { background: #f59e0b; color: white; }

.att-btn.excused { border-color: #6366f1; color: #6366f1; }
.att-btn.excused.active { background: #6366f1; color: white; }

.no-students {
  text-align: center;
  padding: 40px;
  color: #6b7280;
  background: white;
  border-radius: 8px;
  margin-bottom: 40px;
}

.attendance-history {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.attendance-history h2 {
  margin-bottom: 20px;
  color: #1f2937;
}

.filters {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.filters select, .filters input {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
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

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.present { background: #d1fae5; color: #065f46; }
.status-badge.absent { background: #fee2e2; color: #991b1b; }
.status-badge.late { background: #fef3c7; color: #92400e; }
.status-badge.excused { background: #e0e7ff; color: #4338ca; }

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
}

.pagination button {
  padding: 8px 16px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.pagination button:disabled { background: #d1d5db; cursor: not-allowed; }
</style>