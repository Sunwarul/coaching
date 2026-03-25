<template>
  <div class="page">
    <div class="page-header">
      <h1>Exams & Marks Management</h1>
      <button class="btn-primary" @click="showModal = true">Schedule Exam</button>
    </div>

    <div class="filters">
      <select v-model="batchFilter" @change="fetchExams">
        <option value="">All Batches</option>
        <option v-for="batch in batches" :key="batch.id" :value="batch.id">
          {{ batch.name }}
        </option>
      </select>
      <select v-model="typeFilter" @change="fetchExams">
        <option value="">All Types</option>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
        <option value="model_test">Model Test</option>
        <option value="final">Final</option>
        <option value="quiz">Quiz</option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Batch</th>
            <th>Course</th>
            <th>Type</th>
            <th>Total Marks</th>
            <th>Time</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="exam in exams.data" :key="exam.id">
            <td>{{ exam.exam_date }}</td>
            <td>{{ exam.title }}</td>
            <td>{{ exam.batch?.name }}</td>
            <td>{{ exam.batch?.course?.name }}</td>
            <td><span class="badge">{{ exam.type }}</span></td>
            <td>{{ exam.total_mark || '-' }}</td>
            <td>{{ exam.start_time || '-' }} - {{ exam.end_time || '-' }}</td>
            <td>
              <button class="btn-icon" @click="viewMarks(exam)">Marks</button>
              <button class="btn-icon" @click="editExam(exam)">Edit</button>
              <button class="btn-icon danger" @click="deleteExam(exam.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button :disabled="!exams.prev_page_url" @click="changePage(exams.current_page - 1)">Prev</button>
      <span>Page {{ exams.current_page }} of {{ exams.last_page }}</span>
      <button :disabled="!exams.next_page_url" @click="changePage(exams.current_page + 1)">Next</button>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingExam ? 'Edit Exam' : 'Schedule Exam' }}</h2>
        <form @submit.prevent="saveExam">
          <div class="form-grid">
            <div class="form-group">
              <label>Batch *</label>
              <select v-model="form.batch_id" required>
                <option value="">Select Batch</option>
                <option v-for="batch in batches" :key="batch.id" :value="batch.id">
                  {{ batch.name }} - {{ batch.course?.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Title *</label>
              <input v-model="form.title" type="text" required />
            </div>
            <div class="form-group">
              <label>Type *</label>
              <select v-model="form.type" required>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="model_test">Model Test</option>
                <option value="final">Final</option>
                <option value="quiz">Quiz</option>
              </select>
            </div>
            <div class="form-group">
              <label>Date *</label>
              <input v-model="form.exam_date" type="date" required />
            </div>
            <div class="form-group">
              <label>Start Time</label>
              <input v-model="form.start_time" type="time" />
            </div>
            <div class="form-group">
              <label>End Time</label>
              <input v-model="form.end_time" type="time" />
            </div>
            <div class="form-group">
              <label>Total Marks</label>
              <input v-model="form.total_mark" type="number" min="1" />
            </div>
            <div class="form-group full-width" v-if="editingExam">
              <label>Status</label>
              <select v-model="form.is_active">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
            <div class="form-group full-width">
              <label>Description</label>
              <textarea v-model="form.description"></textarea>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingExam ? 'Update' : 'Schedule' }}</button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="showMarksModal" class="modal" @click.self="showMarksModal = false">
      <div class="modal-content large">
        <h2>Enter Marks - {{ selectedExam?.title }}</h2>
        <div class="marks-grid">
          <div v-for="enrollment in examStudents" :key="enrollment.id" class="mark-entry">
            <span class="student-name">{{ enrollment.student?.name }}</span>
            <span class="student-id">{{ enrollment.student?.student_id }}</span>
            <input 
              v-model="marks[enrollment.student_id]" 
              type="number" 
              min="0" 
              :max="selectedExam?.total_mark || 100"
              :placeholder="`Max ${selectedExam?.total_mark || 100}`"
            />
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-secondary" @click="showMarksModal = false">Cancel</button>
          <button class="btn-primary" @click="saveMarks">Save Marks</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const exams = ref({ data: [], current_page: 1, last_page: 1 })
const batches = ref([])
const batchFilter = ref('')
const typeFilter = ref('')
const showModal = ref(false)
const showMarksModal = ref(false)
const editingExam = ref(null)
const selectedExam = ref(null)
const examStudents = ref([])
const marks = ref({})

const form = ref({
  batch_id: '',
  title: '',
  type: 'weekly',
  exam_date: '',
  start_time: '',
  end_time: '',
  total_mark: 100,
  description: '',
  is_active: true
})

const fetchExams = async () => {
  try {
    const params = new URLSearchParams()
    if (batchFilter.value) params.append('batch_id', batchFilter.value)
    if (typeFilter.value) params.append('type', typeFilter.value)
    const response = await axios.get(`/exams?${params}`)
    exams.value = response.data
  } catch (error) {
    console.error('Failed to fetch exams:', error)
  }
}

const fetchBatches = async () => {
  try {
    const response = await axios.get('/batches')
    batches.value = response.data
  } catch (error) {
    console.error('Failed to fetch batches:', error)
  }
}

const changePage = (page) => {
  const params = new URLSearchParams()
  if (batchFilter.value) params.append('batch_id', batchFilter.value)
  if (typeFilter.value) params.append('type', typeFilter.value)
  axios.get(`/exams?page=${page}&${params}`).then(res => exams.value = res.data)
}

const editExam = (exam) => {
  editingExam.value = exam
  form.value = {
    batch_id: exam.batch_id,
    title: exam.title,
    type: exam.type,
    exam_date: exam.exam_date,
    start_time: exam.start_time,
    end_time: exam.end_time,
    total_mark: exam.total_mark,
    description: exam.description,
    is_active: exam.is_active
  }
  showModal.value = true
}

const viewMarks = async (exam) => {
  selectedExam.value = exam
  try {
    const response = await axios.get(`/exams/${exam.id}/students`)
    examStudents.value = response.data
    
    const marksResponse = await axios.get(`/exams/${exam.id}`)
    const existingMarks = marksResponse.data.marks || []
    marks.value = {}
    existingMarks.forEach(m => {
      marks.value[m.student_id] = m.mark
    })
    
    showMarksModal.value = true
  } catch (error) {
    console.error('Failed to load students:', error)
  }
}

const saveExam = async () => {
  try {
    if (editingExam.value) {
      await axios.put(`/exams/${editingExam.value.id}`, form.value)
    } else {
      await axios.post('/exams', form.value)
    }
    closeModal()
    fetchExams()
  } catch (error) {
    console.error('Failed to save exam:', error)
    alert(error.response?.data?.message || 'Failed to save exam')
  }
}

const saveMarks = async () => {
  try {
    const marksData = Object.entries(marks.value).map(([student_id, mark]) => ({
      student_id: parseInt(student_id),
      mark: mark || 0
    }))
    
    await axios.post(`/exams/${selectedExam.value.id}/marks`, {
      marks: marksData
    })
    
    alert('Marks saved successfully!')
    showMarksModal.value = false
  } catch (error) {
    console.error('Failed to save marks:', error)
    alert('Failed to save marks')
  }
}

const deleteExam = async (id) => {
  if (!confirm('Are you sure you want to delete this exam?')) return
  try {
    await axios.delete(`/exams/${id}`)
    fetchExams()
  } catch (error) {
    console.error('Failed to delete exam:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  editingExam.value = null
  form.value = {
    batch_id: '',
    title: '',
    type: 'weekly',
    exam_date: '',
    start_time: '',
    end_time: '',
    total_mark: 100,
    description: '',
    is_active: true
  }
}

onMounted(() => {
  fetchExams()
  fetchBatches()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  color: #1f2937;
  font-size: 24px;
}

.filters {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.filters select {
  padding: 10px 15px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

th {
  background: #f9fafb;
  color: #6b7280;
  font-weight: 600;
  font-size: 14px;
}

.badge {
  background: #e0e7ff;
  color: #4338ca;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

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

.btn-icon {
  padding: 6px 12px;
  background: #f3f4f6;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 5px;
  font-size: 13px;
}

.btn-icon:hover { background: #e5e7eb; }

.btn-icon.danger { color: #dc2626; }
.btn-icon.danger:hover { background: #fee2e2; }

.modal {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
}

.modal-content.large {
  max-width: 700px;
}

.modal-content h2 {
  margin-bottom: 20px;
  color: #1f2937;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width { grid-column: 1 / -1; }

.form-group label {
  margin-bottom: 5px;
  color: #374151;
  font-weight: 500;
  font-size: 14px;
}

.form-group input, .form-group select, .form-group textarea {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.marks-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  max-height: 400px;
  overflow-y: auto;
}

.mark-entry {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f9fafb;
  padding: 10px;
  border-radius: 6px;
}

.student-name {
  flex: 1;
  font-weight: 500;
}

.student-id {
  color: #6b7280;
  font-size: 13px;
}

.mark-entry input {
  width: 80px;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  text-align: center;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-secondary {
  background: #6b7280;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.btn-secondary:hover { background: #4b5563; }
</style>