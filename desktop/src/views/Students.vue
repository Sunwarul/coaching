<template>
  <div class="page">
    <div class="page-header">
      <h1>Students Management</h1>
      <button class="btn-primary" @click="showModal = true">Add New Student</button>
    </div>

    <div class="filters">
      <input v-model="search" type="text" placeholder="Search by name, phone, or ID..." @input="fetchStudents" />
      <select v-model="statusFilter" @change="fetchStudents">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="graduated">Graduated</option>
        <option value="transferred">Transferred</option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Guardian</th>
            <th>Enrolled Courses</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in students.data" :key="student.id">
            <td>{{ student.student_id }}</td>
            <td>{{ student.name }}</td>
            <td>{{ student.phone }}</td>
            <td>{{ student.email || '-' }}</td>
            <td>{{ student.guardian_name }}<br><small>{{ student.guardian_phone }}</small></td>
            <td>
              <span v-for="enrollment in student.enrollments" :key="enrollment.id" class="badge">
                {{ enrollment.batch?.course?.name }}
              </span>
              <span v-if="!student.enrollments?.length">-</span>
            </td>
            <td>
              <span :class="['status-badge', student.status]">{{ student.status }}</span>
            </td>
            <td>
              <button class="btn-icon" @click="editStudent(student)">Edit</button>
              <button class="btn-icon danger" @click="deleteStudent(student.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button :disabled="!students.prev_page_url" @click="changePage(students.current_page - 1)">Prev</button>
      <span>Page {{ students.current_page }} of {{ students.last_page }}</span>
      <button :disabled="!students.next_page_url" @click="changePage(students.current_page + 1)">Next</button>
    </div>

    <div v-if="showModal" class="modal" @click.self="showModal = false">
      <div class="modal-content">
        <h2>{{ editingStudent ? 'Edit Student' : 'Add New Student' }}</h2>
        <form @submit.prevent="saveStudent">
          <div class="form-grid">
            <div class="form-group">
              <label>Name *</label>
              <input v-model="form.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Phone *</label>
              <input v-model="form.phone" type="text" required />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input v-model="form.email" type="email" />
            </div>
            <div class="form-group">
              <label>Date of Birth</label>
              <input v-model="form.date_of_birth" type="date" />
            </div>
            <div class="form-group">
              <label>Gender</label>
              <select v-model="form.gender">
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Blood Group</label>
              <select v-model="form.blood_group">
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div class="form-group">
              <label>Religion</label>
              <input v-model="form.religion" type="text" />
            </div>
            <div class="form-group">
              <label>Institution</label>
              <input v-model="form.institution" type="text" />
            </div>
            <div class="form-group full-width">
              <label>Address</label>
              <textarea v-model="form.address"></textarea>
            </div>
            <div class="form-group">
              <label>Guardian Name *</label>
              <input v-model="form.guardian_name" type="text" required />
            </div>
            <div class="form-group">
              <label>Guardian Phone *</label>
              <input v-model="form.guardian_phone" type="text" required />
            </div>
            <div class="form-group">
              <label>Guardian Relation</label>
              <input v-model="form.guardian_relation" type="text" />
            </div>
            <div class="form-group" v-if="editingStudent">
              <label>Status</label>
              <select v-model="form.status">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
                <option value="transferred">Transferred</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingStudent ? 'Update' : 'Create' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const students = ref({ data: [], current_page: 1, last_page: 1 })
const search = ref('')
const statusFilter = ref('')
const showModal = ref(false)
const editingStudent = ref(null)

const form = ref({
  name: '',
  phone: '',
  email: '',
  date_of_birth: '',
  gender: '',
  blood_group: '',
  religion: '',
  institution: '',
  address: '',
  guardian_name: '',
  guardian_phone: '',
  guardian_relation: '',
  status: 'active'
})

const fetchStudents = async () => {
  try {
    const params = new URLSearchParams()
    if (search.value) params.append('search', search.value)
    if (statusFilter.value) params.append('status', statusFilter.value)
    const response = await axios.get(`/students?${params}`)
    students.value = response.data
  } catch (error) {
    console.error('Failed to fetch students:', error)
  }
}

const changePage = (page) => {
  axios.get(`/students?page=${page}&search=${search.value}&status=${statusFilter.value}`)
    .then(res => students.value = res.data)
}

const editStudent = (student) => {
  editingStudent.value = student
  form.value = { ...student }
  showModal.value = true
}

const saveStudent = async () => {
  try {
    if (editingStudent.value) {
      await axios.put(`/students/${editingStudent.value.id}`, form.value)
    } else {
      await axios.post('/students', form.value)
    }
    showModal.value = false
    editingStudent.value = null
    resetForm()
    fetchStudents()
  } catch (error) {
    console.error('Failed to save student:', error)
    alert(error.response?.data?.message || 'Failed to save student')
  }
}

const deleteStudent = async (id) => {
  if (!confirm('Are you sure you want to delete this student?')) return
  try {
    await axios.delete(`/students/${id}`)
    fetchStudents()
  } catch (error) {
    console.error('Failed to delete student:', error)
  }
}

const resetForm = () => {
  form.value = {
    name: '',
    phone: '',
    email: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    religion: '',
    institution: '',
    address: '',
    guardian_name: '',
    guardian_phone: '',
    guardian_relation: '',
    status: 'active'
  }
}

onMounted(fetchStudents)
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

.filters input, .filters select {
  padding: 10px 15px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.filters input {
  flex: 1;
  max-width: 400px;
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
  display: inline-block;
  background: #e0e7ff;
  color: #4338ca;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 5px;
  margin-bottom: 2px;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active { background: #d1fae5; color: #065f46; }
.status-badge.inactive { background: #fee2e2; color: #991b1b; }
.status-badge.graduated { background: #dbeafe; color: #1e40af; }
.status-badge.transferred { background: #fef3c7; color: #92400e; }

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
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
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

.form-group textarea {
  min-height: 80px;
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