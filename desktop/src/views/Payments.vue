<template>
  <div class="page">
    <div class="page-header">
      <h1>Payments Management</h1>
      <button class="btn-primary" @click="showModal = true">Record Payment</button>
    </div>

    <div class="filters">
      <input v-model="searchStudent" type="text" placeholder="Search student..." @input="fetchPayments" />
      <input v-model="startDate" type="date" @change="fetchPayments" />
      <input v-model="endDate" type="date" @change="fetchPayments" />
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <h3>Today's Collection</h3>
        <p class="stat-value">৳ {{ todayCollection }}</p>
      </div>
      <div class="stat-card">
        <h3>Month Collection</h3>
        <p class="stat-value">৳ {{ monthCollection }}</p>
      </div>
      <div class="stat-card">
        <h3>Due Amount</h3>
        <p class="stat-value">৳ {{ totalDue }}</p>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Month</th>
            <th>Amount</th>
            <th>Discount</th>
            <th>Paid</th>
            <th>Method</th>
            <th>Received By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="payment in payments.data" :key="payment.id">
            <td>{{ payment.payment_date }}</td>
            <td>{{ payment.student?.student_id }}</td>
            <td>{{ payment.student?.name }}</td>
            <td>{{ payment.payment_month }} {{ payment.payment_year }}</td>
            <td>৳ {{ payment.amount }}</td>
            <td>৳ {{ payment.discount || 0 }}</td>
            <td>৳ {{ payment.paid_amount }}</td>
            <td>{{ payment.payment_method || 'cash' }}</td>
            <td>{{ payment.receivedBy?.name || '-' }}</td>
            <td>
              <button class="btn-icon" @click="editPayment(payment)">Edit</button>
              <button class="btn-icon danger" @click="deletePayment(payment.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button :disabled="!payments.prev_page_url" @click="changePage(payments.current_page - 1)">Prev</button>
      <span>Page {{ payments.current_page }} of {{ payments.last_page }}</span>
      <button :disabled="!payments.next_page_url" @click="changePage(payments.current_page + 1)">Next</button>
    </div>

    <div class="due-section">
      <h2>Due Payments</h2>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Monthly Fee</th>
              <th>Total Paid</th>
              <th>Due Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in duePayments" :key="item.enrollment.id">
              <td>{{ item.enrollment.student?.name }}</td>
              <td>{{ item.enrollment.batch?.course?.name }}</td>
              <td>৳ {{ item.enrollment.monthly_fee }}</td>
              <td>৳ {{ item.total_paid }}</td>
              <td class="due-amount">৳ {{ item.due_amount }}</td>
              <td>
                <button class="btn-icon" @click="collectDue(item.enrollment)">Collect</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingPayment ? 'Edit Payment' : 'Record Payment' }}</h2>
        <form @submit.prevent="savePayment">
          <div class="form-grid">
            <div class="form-group">
              <label>Student *</label>
              <select v-model="form.student_id" required @change="loadEnrollments">
                <option value="">Select Student</option>
                <option v-for="student in students" :key="student.id" :value="student.id">
                  {{ student.name }} ({{ student.student_id }})
                </option>
              </select>
            </div>
            <div class="form-group" v-if="form.student_id && enrollments.length">
              <label>Course/Batch</label>
              <select v-model="form.enrollment_id">
                <option value="">Select</option>
                <option v-for="enrollment in enrollments" :key="enrollment.id" :value="enrollment.id">
                  {{ enrollment.batch?.course?.name }} - {{ enrollment.batch?.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Payment Date *</label>
              <input v-model="form.payment_date" type="date" required />
            </div>
            <div class="form-group">
              <label>Month</label>
              <select v-model="form.payment_month">
                <option value="">Select</option>
                <option v-for="m in months" :key="m" :value="m">{{ m }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Year</label>
              <input v-model="form.payment_year" type="number" />
            </div>
            <div class="form-group">
              <label>Amount *</label>
              <input v-model="form.amount" type="number" min="0" required />
            </div>
            <div class="form-group">
              <label>Discount</label>
              <input v-model="form.discount" type="number" min="0" />
            </div>
            <div class="form-group">
              <label>Payment Method</label>
              <select v-model="form.payment_method">
                <option value="cash">Cash</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="rocket">Rocket</option>
                <option value="bank">Bank Transfer</option>
                <option value="card">Card</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Transaction ID</label>
              <input v-model="form.transaction_id" type="text" />
            </div>
            <div class="form-group full-width">
              <label>Notes</label>
              <textarea v-model="form.notes"></textarea>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingPayment ? 'Update' : 'Save' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const payments = ref({ data: [], current_page: 1, last_page: 1 })
const students = ref([])
const enrollments = ref([])
const duePayments = ref([])
const searchStudent = ref('')
const startDate = ref('')
const endDate = ref('')
const showModal = ref(false)
const editingPayment = ref(null)

const todayCollection = ref(0)
const monthCollection = ref(0)
const totalDue = ref(0)

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const form = ref({
  student_id: '',
  enrollment_id: '',
  payment_date: new Date().toISOString().split('T')[0],
  payment_month: months[new Date().getMonth()],
  payment_year: new Date().getFullYear(),
  amount: 0,
  discount: 0,
  payment_method: 'cash',
  transaction_id: '',
  notes: ''
})

const fetchPayments = async () => {
  try {
    const params = new URLSearchParams()
    if (searchStudent.value) params.append('student_id', searchStudent.value)
    if (startDate.value) params.append('start_date', startDate.value)
    if (endDate.value) params.append('end_date', endDate.value)
    const response = await axios.get(`/payments?${params}`)
    payments.value = response.data
  } catch (error) {
    console.error('Failed to fetch payments:', error)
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

const fetchDuePayments = async () => {
  try {
    const response = await axios.get('/payments/due')
    duePayments.value = response.data
    totalDue.value = duePayments.value.reduce((sum, item) => sum + item.due_amount, 0)
  } catch (error) {
    console.error('Failed to fetch due payments:', error)
  }
}

const loadEnrollments = async () => {
  if (!form.value.student_id) {
    enrollments.value = []
    return
  }
  try {
    const response = await axios.get(`/students/${form.value.student_id}/enrollments`)
    enrollments.value = response.data.filter(e => e.status === 'active')
    if (enrollments.value.length > 0) {
      form.value.amount = enrollments.value[0].monthly_fee
    }
  } catch (error) {
    console.error('Failed to load enrollments:', error)
  }
}

const loadStats = async () => {
  try {
    const response = await axios.get('/dashboard')
    todayCollection.value = response.data.stats.today_collection
    monthCollection.value = response.data.stats.monthly_collection
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

const collectDue = (enrollment) => {
  form.value.student_id = enrollment.student_id
  form.value.enrollment_id = enrollment.id
  form.value.amount = enrollment.monthly_fee
  showModal.value = true
}

const changePage = (page) => {
  const params = new URLSearchParams()
  if (searchStudent.value) params.append('student_id', searchStudent.value)
  if (startDate.value) params.append('start_date', startDate.value)
  if (endDate.value) params.append('end_date', endDate.value)
  axios.get(`/payments?page=${page}&${params}`).then(res => payments.value = res.data)
}

const editPayment = (payment) => {
  editingPayment.value = payment
  form.value = {
    student_id: payment.student_id,
    enrollment_id: payment.enrollment_id,
    payment_date: payment.payment_date,
    payment_month: payment.payment_month,
    payment_year: payment.payment_year,
    amount: payment.amount,
    discount: payment.discount,
    payment_method: payment.payment_method,
    transaction_id: payment.transaction_id,
    notes: payment.notes
  }
  showModal.value = true
}

const savePayment = async () => {
  try {
    if (editingPayment.value) {
      await axios.put(`/payments/${editingPayment.value.id}`, form.value)
    } else {
      await axios.post('/payments', form.value)
    }
    closeModal()
    fetchPayments()
    fetchDuePayments()
    loadStats()
  } catch (error) {
    console.error('Failed to save payment:', error)
    alert(error.response?.data?.message || 'Failed to save payment')
  }
}

const deletePayment = async (id) => {
  if (!confirm('Are you sure you want to delete this payment?')) return
  try {
    await axios.delete(`/payments/${id}`)
    fetchPayments()
    loadStats()
  } catch (error) {
    console.error('Failed to delete payment:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  editingPayment.value = null
  form.value = {
    student_id: '',
    enrollment_id: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_month: months[new Date().getMonth()],
    payment_year: new Date().getFullYear(),
    amount: 0,
    discount: 0,
    payment_method: 'cash',
    transaction_id: '',
    notes: ''
  }
  enrollments.value = []
}

onMounted(() => {
  fetchPayments()
  fetchStudents()
  fetchDuePayments()
  loadStats()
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

.filters input, .filters select {
  padding: 10px 15px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.filters input[type="text"] {
  flex: 1;
  max-width: 300px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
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

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
  margin-bottom: 20px;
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

.due-amount {
  color: #dc2626;
  font-weight: 600;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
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

.due-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.due-section h2 {
  margin-bottom: 20px;
  color: #1f2937;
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