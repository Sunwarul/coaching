<template>
  <div class="attendance-page max-w-6xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Attendance</h1>
        <p class="text-slate-500">Track student attendance</p>
      </div>
      <div class="header-actions flex gap-4">
        <Select v-model="selectedBatch" :options="batches" optionLabel="name" optionValue="id" placeholder="Select Batch" @change="loadAttendance" class="batch-select w-64" />
        <DatePicker v-model="selectedDate" dateFormat="yy-mm-dd" @date-select="loadAttendance" showIcon />
        <Button icon="pi pi-check-circle" label="Mark All Present" severity="success" text @click="markAllPresent" :disabled="!selectedBatch" v-tooltip.top="'Mark all students present'" />
        <Button icon="pi pi-times-circle" label="Mark All Absent" severity="danger" text @click="markAllAbsent" :disabled="!selectedBatch" v-tooltip.top="'Mark all students absent'" />
      </div>
    </div>

    <Card v-if="selectedBatch">
      <template #title>
        <div class="card-title flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i class="pi pi-clock text-indigo-500"></i>
            Mark Attendance - {{ selectedDateFormatted }}
          </div>
          <Button icon="pi pi-refresh" text rounded @click="loadAttendance" v-tooltip.top="'Refresh'" />
        </div>
      </template>
      <template #content>
        <div v-if="loadingStudents" class="text-center py-8">
          <i class="pi pi-spin pi-spinner text-3xl text-slate-400"></i>
        </div>
        <div v-else-if="loadError" class="empty-state text-center py-12 text-red-400">
          <i class="pi pi-exclamation-circle text-5xl mb-4"></i>
          <p>{{ loadError }}</p>
          <Button label="Retry" text @click="loadAttendance" class="mt-4" />
        </div>
        <div v-else-if="students.length" class="attendance-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="student in students" :key="student.id" class="attendance-card flex justify-between items-center p-4 bg-white rounded-lg border-2 transition-all duration-200" :class="getAttendanceClass(student.id)">
            <div class="student-info flex items-center gap-3">
              <div class="avatar w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-semibold">
                {{ getInitials(student.name) }}
              </div>
              <div>
                <strong class="block text-slate-800">{{ student.name }}</strong>
                <span class="text-xs text-slate-500">{{ student.phone }}</span>
              </div>
            </div>
            <div class="flex gap-1 items-center">
              <span v-if="getAttendanceStatus(student.id)" class="text-xs mr-2" :class="getAttendanceStatus(student.id) === 'present' ? 'text-emerald-500' : 'text-red-500'">
                {{ getAttendanceStatus(student.id) === 'present' ? 'Present' : 'Absent' }}
              </span>
              <Button
                icon="pi pi-check"
                :class="getAttendanceStatus(student.id) === 'present' ? 'present-btn' : ''"
                rounded
                severity="success"
                size="small"
                @click="markAttendance(student.id, 'present')"
              />
              <Button
                icon="pi pi-times"
                :class="getAttendanceStatus(student.id) === 'absent' ? 'absent-btn' : ''"
                rounded
                severity="danger"
                size="small"
                @click="markAttendance(student.id, 'absent')"
              />
            </div>
          </div>
        </div>
        <div v-else class="empty-state text-center py-12 text-slate-400">
          <i class="pi pi-users text-5xl mb-4"></i>
          <p>No students found in this batch</p>
        </div>
        <div class="attendance-summary flex justify-center gap-8 mt-6 pt-6 border-t border-slate-200" v-if="students.length">
          <div class="summary-item flex items-center gap-2 font-semibold text-emerald-500">
            <i class="pi pi-check-circle"></i>
            <span>Present: {{ presentCount }}</span>
          </div>
          <div class="summary-item flex items-center gap-2 font-semibold text-red-500">
            <i class="pi pi-times-circle"></i>
            <span>Absent: {{ absentCount }}</span>
          </div>
          <div class="summary-item flex items-center gap-2 font-semibold text-slate-600">
            <i class="pi pi-chart-pie"></i>
            <span>Percentage: {{ attendancePercentage }}%</span>
          </div>
        </div>
      </template>
    </Card>

    <Card v-else>
      <template #content>
        <div class="empty-state text-center py-12 text-slate-400">
          <i class="pi pi-calendar text-5xl mb-4"></i>
          <p>Please select a batch to mark attendance</p>
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Tooltip from 'primevue/tooltip'

const toast = useToast()

const batches = ref([])
const students = ref([])
const selectedBatch = ref(null)
const selectedDate = ref(new Date())
const attendanceRecords = ref({})
const loadingStudents = ref(false)
const loadError = ref(null)

const selectedDateFormatted = computed(() => {
  if (!selectedDate.value) return ''
  return new Date(selectedDate.value).toISOString().split('T')[0]
})

const presentCount = computed(() =>
  Object.values(attendanceRecords.value).filter(s => s === 'present').length
)

const absentCount = computed(() =>
  Object.values(attendanceRecords.value).filter(s => s === 'absent').length
)

const attendancePercentage = computed(() => {
  if (!students.value.length) return 0
  return Math.round((presentCount.value / students.value.length) * 100)
})

const getInitials = (name) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const getAttendanceStatus = (studentId) => attendanceRecords.value[studentId] || null

const getAttendanceClass = (studentId) => {
  const status = getAttendanceStatus(studentId)
  if (status === 'present') return 'border-emerald-500 bg-emerald-50'
  if (status === 'absent') return 'border-red-500 bg-red-50'
  return 'border-slate-200'
}

const loadBatches = async () => {
  try {
    const response = await axios.get('/batches')
    batches.value = response.data?.data || response.data || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load batches.', life: 4000 })
  }
}

const loadAttendance = async () => {
  if (!selectedBatch.value) return
  loadError.value = null
  loadingStudents.value = true
  try {
    const dateStr = Array.isArray(selectedDate.value)
      ? new Date(selectedDate.value).toISOString().split('T')[0]
      : selectedDateFormatted.value

    const [studentsRes, attendanceRes] = await Promise.all([
      axios.get(`/batches/${selectedBatch.value}/students`),
      axios.get(`/attendance/batch/${selectedBatch.value}?date=${dateStr}`)
    ])

    const rawStudents = studentsRes.data?.data ?? studentsRes.data ?? []
    students.value = rawStudents.map(s => (typeof s === 'object' && s.id) ? s : s.student || s)

    const records = attendanceRes.data?.data ?? (attendanceRes.data?.data ?? attendanceRes.data ?? [])
    attendanceRecords.value = {}
    records
      .filter(r => r.date === dateStr)
      .forEach(r => { attendanceRecords.value[r.student_id] = r.status })
  } catch (error) {
    loadError.value = 'Failed to load attendance data.'
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
    students.value = []
    attendanceRecords.value = {}
  } finally {
    loadingStudents.value = false
  }
}

const markAttendance = async (studentId, status) => {
  const previousStatus = attendanceRecords.value[studentId]
  attendanceRecords.value[studentId] = status

  try {
    await axios.post('/attendance', {
      student_id: studentId,
      batch_id: selectedBatch.value,
      date: selectedDateFormatted.value,
      status
    })
  } catch (error) {
    attendanceRecords.value[studentId] = previousStatus
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to mark attendance.', life: 4000 })
  }
}

const markAllPresent = () => {
  students.value.forEach(s => markAttendance(s.id, 'present'))
}

const markAllAbsent = () => {
  students.value.forEach(s => markAttendance(s.id, 'absent'))
}

onMounted(() => {
  loadBatches()
})
</script>

<style scoped>
.present-btn {
  background: #10b981 !important;
  border-color: #10b981 !important;
  color: white !important;
}
.absent-btn {
  background: #dc2626 !important;
  border-color: #dc2626 !important;
  color: white !important;
}
</style>