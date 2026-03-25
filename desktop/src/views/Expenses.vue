<template>
  <div class="page">
    <div class="page-header">
      <h1>Expenses Management</h1>
      <button class="btn-primary" @click="showModal = true">Add Expense</button>
    </div>

    <div class="filters">
      <select v-model="categoryFilter" @change="fetchExpenses">
        <option value="">All Categories</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">
          {{ cat.name }}
        </option>
      </select>
      <input v-model="startDate" type="date" @change="fetchExpenses" />
      <input v-model="endDate" type="date" @change="fetchExpenses" />
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <h3>Today's Expenses</h3>
        <p class="stat-value">৳ {{ todayExpenses }}</p>
      </div>
      <div class="stat-card">
        <h3>Month Expenses</h3>
        <p class="stat-value">৳ {{ monthExpenses }}</p>
      </div>
      <div class="stat-card">
        <h3>Total Expenses</h3>
        <p class="stat-value">৳ {{ totalExpenses }}</p>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Created By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="expense in expenses.data" :key="expense.id">
            <td>{{ expense.expense_date }}</td>
            <td>{{ expense.title }}</td>
            <td>{{ expense.category?.name || '-' }}</td>
            <td>৳ {{ expense.amount }}</td>
            <td>{{ expense.payment_method || 'cash' }}</td>
            <td>{{ expense.createdBy?.name || '-' }}</td>
            <td>
              <button class="btn-icon" @click="editExpense(expense)">Edit</button>
              <button class="btn-icon danger" @click="deleteExpense(expense.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button :disabled="!expenses.prev_page_url" @click="changePage(expenses.current_page - 1)">Prev</button>
      <span>Page {{ expenses.current_page }} of {{ expenses.last_page }}</span>
      <button :disabled="!expenses.next_page_url" @click="changePage(expenses.current_page + 1)">Next</button>
    </div>

    <div class="categories-section">
      <h2>Expense Categories</h2>
      <div class="category-list">
        <div v-for="cat in categories" :key="cat.id" class="category-card">
          <span>{{ cat.name }}</span>
          <button class="btn-icon danger" @click="deleteCategory(cat.id)">Delete</button>
        </div>
        <div class="category-input">
          <input v-model="newCategory" type="text" placeholder="New category name" />
          <button class="btn-primary" @click="addCategory">Add</button>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <h2>{{ editingExpense ? 'Edit Expense' : 'Add Expense' }}</h2>
        <form @submit.prevent="saveExpense">
          <div class="form-grid">
            <div class="form-group">
              <label>Title *</label>
              <input v-model="form.title" type="text" required />
            </div>
            <div class="form-group">
              <label>Category</label>
              <select v-model="form.expense_category_id">
                <option value="">Select Category</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                  {{ cat.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>Amount *</label>
              <input v-model="form.amount" type="number" min="0" required />
            </div>
            <div class="form-group">
              <label>Date *</label>
              <input v-model="form.expense_date" type="date" required />
            </div>
            <div class="form-group">
              <label>Payment Method</label>
              <select v-model="form.payment_method">
                <option value="cash">Cash</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank">Bank Transfer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Transaction ID</label>
              <input v-model="form.transaction_id" type="text" />
            </div>
            <div class="form-group full-width">
              <label>Description</label>
              <textarea v-model="form.description"></textarea>
            </div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
            <button type="submit" class="btn-primary">{{ editingExpense ? 'Update' : 'Save' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const expenses = ref({ data: [], current_page: 1, last_page: 1 })
const categories = ref([])
const categoryFilter = ref('')
const startDate = ref('')
const endDate = ref('')
const showModal = ref(false)
const editingExpense = ref(null)
const newCategory = ref('')

const todayExpenses = ref(0)
const monthExpenses = ref(0)
const totalExpenses = ref(0)

const form = ref({
  title: '',
  expense_category_id: '',
  amount: 0,
  expense_date: new Date().toISOString().split('T')[0],
  payment_method: 'cash',
  transaction_id: '',
  description: ''
})

const fetchExpenses = async () => {
  try {
    const params = new URLSearchParams()
    if (categoryFilter.value) params.append('category_id', categoryFilter.value)
    if (startDate.value) params.append('start_date', startDate.value)
    if (endDate.value) params.append('end_date', endDate.value)
    const response = await axios.get(`/expenses?${params}`)
    expenses.value = response.data
  } catch (error) {
    console.error('Failed to fetch expenses:', error)
  }
}

const fetchCategories = async () => {
  try {
    const response = await axios.get('/expenses/categories')
    categories.value = response.data
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

const loadStats = async () => {
  try {
    const response = await axios.get('/dashboard')
    monthExpenses.value = response.data.stats.monthly_expenses
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

const changePage = (page) => {
  const params = new URLSearchParams()
  if (categoryFilter.value) params.append('category_id', categoryFilter.value)
  if (startDate.value) params.append('start_date', startDate.value)
  if (endDate.value) params.append('end_date', endDate.value)
  axios.get(`/expenses?page=${page}&${params}`).then(res => expenses.value = res.data)
}

const editExpense = (expense) => {
  editingExpense.value = expense
  form.value = {
    title: expense.title,
    expense_category_id: expense.expense_category_id,
    amount: expense.amount,
    expense_date: expense.expense_date,
    payment_method: expense.payment_method,
    transaction_id: expense.transaction_id,
    description: expense.description
  }
  showModal.value = true
}

const saveExpense = async () => {
  try {
    if (editingExpense.value) {
      await axios.put(`/expenses/${editingExpense.value.id}`, form.value)
    } else {
      await axios.post('/expenses', form.value)
    }
    closeModal()
    fetchExpenses()
    loadStats()
  } catch (error) {
    console.error('Failed to save expense:', error)
    alert(error.response?.data?.message || 'Failed to save expense')
  }
}

const deleteExpense = async (id) => {
  if (!confirm('Are you sure you want to delete this expense?')) return
  try {
    await axios.delete(`/expenses/${id}`)
    fetchExpenses()
    loadStats()
  } catch (error) {
    console.error('Failed to delete expense:', error)
  }
}

const addCategory = async () => {
  if (!newCategory.value.trim()) return
  try {
    await axios.post('/expense-categories', { name: newCategory.value })
    newCategory.value = ''
    fetchCategories()
  } catch (error) {
    console.error('Failed to add category:', error)
  }
}

const deleteCategory = async (id) => {
  if (!confirm('Are you sure you want to delete this category?')) return
  try {
    await axios.delete(`/expense-categories/${id}`)
    fetchCategories()
  } catch (error) {
    console.error('Failed to delete category:', error)
  }
}

const closeModal = () => {
  showModal.value = false
  editingExpense.value = null
  form.value = {
    title: '',
    expense_category_id: '',
    amount: 0,
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: 'cash',
    transaction_id: '',
    description: ''
  }
}

onMounted(() => {
  fetchExpenses()
  fetchCategories()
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
  color: #dc2626;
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

.categories-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.categories-section h2 {
  margin-bottom: 20px;
  color: #1f2937;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.category-card {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f3f4f6;
  padding: 10px 15px;
  border-radius: 6px;
}

.category-input {
  display: flex;
  gap: 10px;
}

.category-input input {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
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