<template>
  <div class="page">
    <div class="page-header">
      <h1>Courses Management</h1>
      <button class="btn-primary" @click="showModal = true">Add New Course</button>
    </div>

    <div class="filters">
      <select v-model="levelFilter" @change="fetchCourses">
        <option value="">All Levels</option>
        <option value="SSC">SSC</option>
        <option value="HSC">HSC</option>
        <option value="University">University</option>
        <option value="Job">Job Preparation</option>
        <option value="Language">Language</option>
        <option value="Other">Other</option>
      </select>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Course Name</th>
            <th>Level</th>
            <th>Duration (Months)</th>
            <th>Active Batches</th>
            <th>Total Students</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="course in courses" :key="course.id">
            <td>{{ course.code }}</td>
            <td>{{ course.name }}</td>
            <td><span class="badge">{{ course.level }}</span></td>
            <td>{{ course.duration_months || '-' }}</td>
            <td>{{ course.batches?.filter(b => b.is_active).length || 0 }}</td>
            <td>{{ getTotalStudents(course) }}</td>
            <td>
              <span :class="['status-badge', course.is_active ? 'active' : 'inactive']">
                {{ course.is_active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <button class="btn-icon" @click="editCourse(course)">Edit</button>
              <button class="btn-icon danger" @click="deleteCourse(course.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal" @click.self="showModal = false">
      <div class="modal-content">
        <h2>{{ editingCourse ? 'Edit Course' : 'Add New Course' }}</h2>
        <form @submit.prevent="saveCourse">
          <div class="form-grid">
            <div class="form-group">
              <label>Course Name *</label>
              <input v-model="form.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Course Code *</label>
              <input v-model="form.code" type="text" required :disabled="editingCourse" />
            </div>
            <div class="form-group">
              <label>Level *</label>
              <select v-model="form.level" required>
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
                <option value="University">University</option>
                <option value="Job">Job Preparation</option>
                <option value="Language">Language</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Duration (Months)</label>
              <input v-model="form.duration_months" type="number" min="1" />
            </div>
            <div class="form-group full-width">
              <label>Description</label>
              <textarea v-model="form.description"></textarea>
            </div>
            <div class="form-group" v-if="editingCourse">
              <label>Status</label>
              <select v-model="form.is_active">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingCourse ? 'Update' : 'Create' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const courses = ref([])
const levelFilter = ref('')
const showModal = ref(false)
const editingCourse = ref(null)

const form = ref({
  name: '',
  code: '',
  level: 'SSC',
  duration_months: null,
  description: '',
  is_active: true
})

const fetchCourses = async () => {
  try {
    const params = levelFilter.value ? `?level=${levelFilter.value}` : ''
    const response = await axios.get(`/courses${params}`)
    courses.value = response.data
  } catch (error) {
    console.error('Failed to fetch courses:', error)
  }
}

const getTotalStudents = (course) => {
  if (!course.batches) return 0
  return course.batches.reduce((sum, batch) => sum + (batch.current_seats || 0), 0)
}

const editCourse = (course) => {
  editingCourse.value = course
  form.value = { 
    name: course.name, 
    code: course.code, 
    level: course.level, 
    duration_months: course.duration_months,
    description: course.description,
    is_active: course.is_active
  }
  showModal.value = true
}

const saveCourse = async () => {
  try {
    if (editingCourse.value) {
      await axios.put(`/courses/${editingCourse.value.id}`, form.value)
    } else {
      await axios.post('/courses', form.value)
    }
    showModal.value = false
    editingCourse.value = null
    resetForm()
    fetchCourses()
  } catch (error) {
    console.error('Failed to save course:', error)
    alert(error.response?.data?.message || 'Failed to save course')
  }
}

const deleteCourse = async (id) => {
  if (!confirm('Are you sure you want to delete this course?')) return
  try {
    await axios.delete(`/courses/${id}`)
    fetchCourses()
  } catch (error) {
    console.error('Failed to delete course:', error)
    alert('Cannot delete course with active batches')
  }
}

const resetForm = () => {
  form.value = {
    name: '',
    code: '',
    level: 'SSC',
    duration_months: null,
    description: '',
    is_active: true
  }
}

onMounted(fetchCourses)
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