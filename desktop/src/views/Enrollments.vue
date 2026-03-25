<template>
  <div class="page">
    <div class="page-header">
      <h1>Enrollments Management</h1>
      <button class="btn-primary" @click="showModal = true">New Enrollment</button>
    </div>

    <div class="filters">
      <select v-model="batchFilter" @change="fetchEnrollments">
        <option value="">All Batches</option>
        <option v-for="batch in batches" :key="batch.id" :value="batch.id">
          {{ batch.name }} ({{ batch.course?.name }})
        </option>
      </select>
      <select v-model="statusFilter" @change="fetchEnrollments">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
        <option value="dropped">Dropped</option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Batch</th>
            <th>Course</th>
            <th>Monthly Fee</th>
            <th>Admission Fee</th>
            <th>Discount</th>
            <th>Enrollment Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="enrollment in enrollments.data" :key="enrollment.id">
            <td>{{ enrollment.student?.student_id }}</td>
            <td>{{ enrollment.student?.name }}</td>
            <td>{{ enrollment.batch?.name }}</td>
            <td>{{ enrollment.batch?.course?.name }}</td>
            <td>৳ {{ enrollment.monthly_fee }}</td>
            <td>৳ {{ enrollment.admission_fee || 0 }}</td>
            <td>৳ {{ enrollment.discount || 0 }}</td>
            <td>{{ enrollment.enrollment_date }}</td>
            <td>
              <span :class="['status-badge', enrollment.status]">{{ enrollment.status }}</span>
            </td>
            <td>
              <button class="btn-icon" @click="editEnrollment(enrollment)">Edit</button>
              <button class="btn-icon danger" @click="deleteEnrollment(enrollment.id)">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button :disabled="!enrollments.prev_page_url" @click="changePage(enrollments.current_page - 1)">Prev</button>
      <span>Page {{ enrollments.current_page }} of {{ enrollments.last_page }}</span>
      <button :disabled="!enrollments.next_page_url" @click="changePage(enrollments.current_page + 1)">Next</button>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingEnrollment ? 'Edit Enrollment' : 'New Enrollment' }}</h2>
        <form @submit.prevent="saveEnrollment">
          <div class="form-grid">
            <div class="form-group">
              <label>Student *</label>
              <select v-model="form.student_id" required :disabled="editingEnrollment">
                <option value="">Select Student</option>
                <option v-for="student in students" :key="student.id" :value="student.id">
                  {{ student.name }} ({{ student.student_id }})
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Batch *</label>
              <select v-model="form.batch_id" required :disabled="editingEnrollment" @change="onBatchChange">
                <option value="">Select Batch</option>
                <option v-for="batch in activeBatches" :key="batch.id" :value="batch.id">
                  {{ batch.name }} - {{ batch.course?.name }} ({{ batch.current_seats }}/{{ batch.seat_limit }})
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Enrollment Date *</label>
              <input v-model="form.enrollment_date" type="date" required />
            </div>
            <div class="form-group">
              <label>Monthly Fee *</label>
              <input v-model="form.monthly_fee" type="number" min="0" required />
            </div>
            <div class="form-group">
              <label>Admission Fee</label>
              <input v-model="form.admission_fee" type="number" min="0" />
            </div>
            <div class="form-group">
              <label>Discount</label>
              <input v-model="form.discount" type="number" min="0" />
            </div>
            <div class="form-group full-width">
              <label>Discount Reason</label>
              <input v-model="form.discount_reason" type="text" />
            </div>
            <div class="form-group full-width">
              <label>Notes</label>
              <textarea v-model="form.notes"></textarea>
            </div>
            <div class="form-group" v-if="editingEnrollment">
              <label>Status</label>
              <select v-model="form.status">
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingEnrollment ? 'Update' : 'Enroll' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'

const enrollments = ref({ data: [], current_page: 1, last_page: 1 })
const students = ref([])
const batches = ref([])
const batchFilter = ref('')
const statusFilter = ref('')
const showModal = ref(false)
const editingEnrollment = ref(null)

const form = ref({
  student_id: '',
  batch_id: '',
  enrollment_date: new Date().toISOString().split('T')[0],
  monthly_fee: 0,
  admission_fee: 0,
  discount: 0,
  discount_reason: '',
  notes: '',
  status: 'active'
})

const activeBatches = computed(() => batches.value.filter(b => b.is_active))

const fetchEnrollments = async () => {
  try {
    const params = new URLSearchParams()
    if (batchFilter.value) params.append('batch_id', batchFilter.value)
    if (statusFilter.value) params.append('status', statusFilter.value)
    const response = await axios.get(`/enrollments?${params}`)
    enrollments.value = response.data
  } catch (error) {
    console.error('Failed to fetch enrollments:', error)
  }
}

const fetchStudents = async () => {
  try {
    const response = await axios.get('/students?status=active')
    students.value = response.data.data
  } catch (error) {
    console.error('Failed to fetch students:', error)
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

const onBatchChange = () => {
  const batch = batches.value.find(b => b.id === form.value.batch_id)
  if (batch && batch.course) {
    form.value.monthly_fee = batch.course.feeStructures?.[0]?.fee || 0
  }
}

const changePage = (page) => {
  const params = new URLSearchParams()
  if (batchFilter.value) params.append('batch_id', batchFilter.value)
  if (statusFilter.value) params.append('status', statusFilter.value)
  axios.get(`/enrollments?page=${page}&${params}`).then(res => enrollments.value = res.data)
}

const editEnrollment = (enrollment) => {
  editingEnrollment.value = enrollment
  form.value = {
    student_id: enrollment.student_id,
    batch_id: enrollment.batch_id,
    enrollment_date: enrollment.enrollment_date,
    monthly_fee: enrollment.monthly_fee,
    admission_fee: enrollment.admission_fee,
    discount: enrollment.discount,
    discount_reason: enrollment.discount_reason,
    notes: enrollment.notes,
    status: enrollment.status
  }
  showModal.value = true
}

const saveEnrollment = async () => {
  try {
    if (editingEnrollment.value) {
      await axios.put(`/enrollments/${editingEnrollment.value.id}`, form.value)
    } else {
      await axios.post('/enrollments', form.value)
    }
    closeModal()
    fetchEnrollments()
  } catch (error) {
    console.error('Failed to save enrollment:', error)
    alert(error.response?.data?.message || 'Failed to save enrollment')
  }
}

const deleteEnrollment = async (id) => {
  if (!confirm('Are you sure you want to remove this enrollment?')) return
  try {
    await axios.delete(`/enrollments/${id}`)
    fetchEnrollments()
  } catch (error) {
    console.error('Failed to delete enrollment:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  editingEnrollment.value = null
  form.value = {
    student_id: '',
    batch_id: '',
    enrollment_date: new Date().toISOString().split('T')[0],
    monthly_fee: 0,
    admission_fee: 0,
    discount: 0,
    discount_reason: '',
    notes: '',
    status: 'active'
  }
}

onMounted(() => {
  fetchEnrollments()
  fetchStudents()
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

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active { background: #d1fae5; color: #065f46; }
.status-badge.completed { background: #dbeafe; color: #1e40af; }
.status-badge.dropped { background: #fee2e2; color: #991b1b; }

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