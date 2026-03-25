<template>
  <div class="page">
    <div class="page-header">
      <h1>Batches Management</h1>
      <button class="btn-primary" @click="showModal = true">Add New Batch</button>
    </div>

    <div class="filters">
      <select v-model="courseFilter" @change="fetchBatches">
        <option value="">All Courses</option>
        <option v-for="course in courses" :key="course.id" :value="course.id">
          {{ course.name }}
        </option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Batch Code</th>
            <th>Batch Name</th>
            <th>Course</th>
            <th>Shift</th>
            <th>Time</th>
            <th>Seats</th>
            <th>Start Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="batch in batches" :key="batch.id">
            <td>{{ batch.batch_code }}</td>
            <td>{{ batch.name }}</td>
            <td>{{ batch.course?.name }}</td>
            <td>{{ batch.shift || '-' }}</td>
            <td>{{ batch.start_time }} - {{ batch.end_time }}</td>
            <td>{{ batch.current_seats }}/{{ batch.seat_limit }}</td>
            <td>{{ batch.start_date }}</td>
            <td>
              <span :class="['status-badge', batch.is_active ? 'active' : 'inactive']">
                {{ batch.is_active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <button class="btn-icon" @click="editBatch(batch)">Edit</button>
              <button class="btn-icon" @click="viewStudents(batch)">Students</button>
              <button class="btn-icon danger" @click="deleteBatch(batch.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingBatch ? 'Edit Batch' : 'Add New Batch' }}</h2>
        <form @submit.prevent="saveBatch">
          <div class="form-grid">
            <div class="form-group">
              <label>Course *</label>
              <select v-model="form.course_id" required>
                <option value="">Select Course</option>
                <option v-for="course in courses" :key="course.id" :value="course.id">
                  {{ course.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Batch Name *</label>
              <input v-model="form.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Batch Code *</label>
              <input v-model="form.batch_code" type="text" required :disabled="editingBatch" />
            </div>
            <div class="form-group">
              <label>Shift</label>
              <select v-model="form.shift">
                <option value="">Select</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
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
              <label>Start Date</label>
              <input v-model="form.start_date" type="date" />
            </div>
            <div class="form-group">
              <label>End Date</label>
              <input v-model="form.end_date" type="date" />
            </div>
            <div class="form-group">
              <label>Seat Limit</label>
              <input v-model="form.seat_limit" type="number" min="1" />
            </div>
            <div class="form-group" v-if="editingBatch">
              <label>Status</label>
              <select v-model="form.is_active">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingBatch ? 'Update' : 'Create' }}</button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="showStudentsModal" class="modal" @click.self="showStudentsModal = false">
      <div class="modal-content large">
        <h2>Students in {{ selectedBatch?.name }}</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Enrollment Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="enrollment in batchStudents" :key="enrollment.id">
              <td>{{ enrollment.student?.student_id }}</td>
              <td>{{ enrollment.student?.name }}</td>
              <td>{{ enrollment.student?.phone }}</td>
              <td>{{ enrollment.enrollment_date }}</td>
            </tr>
          </tbody>
        </table>
        <div class="modal-actions">
          <button class="btn-secondary" @click="showStudentsModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const batches = ref([])
const courses = ref([])
const courseFilter = ref('')
const showModal = ref(false)
const showStudentsModal = ref(false)
const editingBatch = ref(null)
const selectedBatch = ref(null)
const batchStudents = ref([])

const form = ref({
  course_id: '',
  name: '',
  batch_code: '',
  shift: '',
  start_time: '',
  end_time: '',
  start_date: '',
  end_date: '',
  seat_limit: 30,
  is_active: true
})

const fetchBatches = async () => {
  try {
    const params = courseFilter.value ? `?course_id=${courseFilter.value}` : ''
    const response = await axios.get(`/batches${params}`)
    batches.value = response.data
  } catch (error) {
    console.error('Failed to fetch batches:', error)
  }
}

const fetchCourses = async () => {
  try {
    const response = await axios.get('/courses')
    courses.value = response.data
  } catch (error) {
    console.error('Failed to fetch courses:', error)
  }
}

const editBatch = (batch) => {
  editingBatch.value = batch
  form.value = {
    course_id: batch.course_id,
    name: batch.name,
    batch_code: batch.batch_code,
    shift: batch.shift,
    start_time: batch.start_time,
    end_time: batch.end_time,
    start_date: batch.start_date,
    end_date: batch.end_date,
    seat_limit: batch.seat_limit,
    is_active: batch.is_active
  }
  showModal.value = true
}

const viewStudents = async (batch) => {
  selectedBatch.value = batch
  try {
    const response = await axios.get(`/batches/${batch.id}/students`)
    batchStudents.value = response.data
    showStudentsModal.value = true
  } catch (error) {
    console.error('Failed to fetch students:', error)
  }
}

const saveBatch = async () => {
  try {
    if (editingBatch.value) {
      await axios.put(`/batches/${editingBatch.value.id}`, form.value)
    } else {
      await axios.post('/batches', form.value)
    }
    closeModal()
    fetchBatches()
  } catch (error) {
    console.error('Failed to save batch:', error)
    alert(error.response?.data?.message || 'Failed to save batch')
  }
}

const deleteBatch = async (id) => {
  if (!confirm('Are you sure you want to delete this batch?')) return
  try {
    await axios.delete(`/batches/${id}`)
    fetchBatches()
  } catch (error) {
    console.error('Failed to delete batch:', error)
    alert('Cannot delete batch with enrolled students')
  }
}

const closeModal = () => {
  showModal.value = false
  editingBatch.value = null
  form.value = {
    course_id: '',
    name: '',
    batch_code: '',
    shift: '',
    start_time: '',
    end_time: '',
    start_date: '',
    end_date: '',
    seat_limit: 30,
    is_active: true
  }
}

onMounted(() => {
  fetchBatches()
  fetchCourses()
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

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active { background: #d1fae5; color: #065f46; }
.status-badge.inactive { background: #fee2e2; color: #991b1b; }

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
  max-width: 800px;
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

.form-group label {
  margin-bottom: 5px;
  color: #374151;
  font-weight: 500;
  font-size: 14px;
}

.form-group input, .form-group select {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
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