<template>
  <div class="page">
    <div class="page-header">
      <h1>Teachers & Staff Management</h1>
      <button class="btn-primary" @click="showModal = true">Add New Teacher</button>
    </div>

    <div class="filters">
      <select v-model="roleFilter" @change="fetchTeachers">
        <option value="">All Roles</option>
        <option value="Teacher">Teacher</option>
        <option value="Staff">Staff</option>
        <option value="Admin">Admin</option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Role</th>
            <th>Qualification</th>
            <th>Institution</th>
            <th>Salary</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="teacher in teachers" :key="teacher.id">
            <td>{{ teacher.name }}</td>
            <td>{{ teacher.phone }}</td>
            <td>{{ teacher.email }}</td>
            <td><span class="badge">{{ teacher.role }}</span></td>
            <td>{{ teacher.qualification || '-' }}</td>
            <td>{{ teacher.institution || '-' }}</td>
            <td>৳ {{ teacher.salary || 0 }}</td>
            <td>
              <span :class="['status-badge', teacher.is_active ? 'active' : 'inactive']">
                {{ teacher.is_active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <button class="btn-icon" @click="editTeacher(teacher)">Edit</button>
              <button class="btn-icon danger" @click="deleteTeacher(teacher.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingTeacher ? 'Edit Teacher' : 'Add New Teacher' }}</h2>
        <form @submit.prevent="saveTeacher">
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
              <label>Email *</label>
              <input v-model="form.email" type="email" required />
            </div>
            <div class="form-group">
              <label>Role</label>
              <select v-model="form.role">
                <option value="Teacher">Teacher</option>
                <option value="Staff">Staff</option>
                <option value="Admin">Admin</option>
              </select>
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
              <label>Qualification</label>
              <input v-model="form.qualification" type="text" />
            </div>
            <div class="form-group">
              <label>Institution</label>
              <input v-model="form.institution" type="text" />
            </div>
            <div class="form-group">
              <label>Salary</label>
              <input v-model="form.salary" type="number" min="0" />
            </div>
            <div class="form-group">
              <label>Joining Date</label>
              <input v-model="form.joining_date" type="date" />
            </div>
            <div class="form-group full-width">
              <label>Address</label>
              <textarea v-model="form.address"></textarea>
            </div>
            <div class="form-group" v-if="editingTeacher">
              <label>Status</label>
              <select v-model="form.is_active">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingTeacher ? 'Update' : 'Create' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const teachers = ref([])
const roleFilter = ref('')
const showModal = ref(false)
const editingTeacher = ref(null)

const form = ref({
  name: '',
  phone: '',
  email: '',
  role: 'Teacher',
  date_of_birth: '',
  gender: '',
  blood_group: '',
  religion: '',
  qualification: '',
  institution: '',
  salary: '',
  joining_date: '',
  address: '',
  is_active: true
})

const fetchTeachers = async () => {
  try {
    const params = roleFilter.value ? `?role=${roleFilter.value}` : ''
    const response = await axios.get(`/teachers${params}`)
    teachers.value = response.data
  } catch (error) {
    console.error('Failed to fetch teachers:', error)
  }
}

const editTeacher = (teacher) => {
  editingTeacher.value = teacher
  form.value = { ...teacher }
  showModal.value = true
}

const saveTeacher = async () => {
  try {
    if (editingTeacher.value) {
      await axios.put(`/teachers/${editingTeacher.value.id}`, form.value)
    } else {
      await axios.post('/teachers', form.value)
    }
    closeModal()
    fetchTeachers()
  } catch (error) {
    console.error('Failed to save teacher:', error)
    alert(error.response?.data?.message || 'Failed to save teacher')
  }
}

const deleteTeacher = async (id) => {
  if (!confirm('Are you sure you want to delete this teacher?')) return
  try {
    await axios.delete(`/teachers/${id}`)
    fetchTeachers()
  } catch (error) {
    console.error('Failed to delete teacher:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  editingTeacher.value = null
  form.value = {
    name: '',
    phone: '',
    email: '',
    role: 'Teacher',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    religion: '',
    qualification: '',
    institution: '',
    salary: '',
    joining_date: '',
    address: '',
    is_active: true
  }
}

onMounted(fetchTeachers)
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