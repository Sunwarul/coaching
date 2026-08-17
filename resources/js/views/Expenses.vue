<template>
  <div class="expenses-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Expenses</h1>
        <p class="text-slate-500">Manage expenses and categories</p>
      </div>
      <div class="header-actions flex gap-2">
        <Button label="Add Category" icon="pi pi-tag" text @click="openCategoryDialog()" />
        <Button label="Add Expense" icon="pi pi-plus" @click="openDialog()" />
      </div>
    </div>

    <div class="summary-cards mb-6">
      <Card class="bg-gradient-to-r from-rose-500 to-red-600 text-white">
        <template #content>
          <div class="summary-item flex items-center gap-4">
            <i class="pi pi-wallet text-3xl"></i>
            <div>
              <span class="block text-sm opacity-90">Total Expenses</span>
              <span class="block text-2xl font-bold">৳ {{ formatNumber(totalExpenses) }}</span>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="expenses"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 60rem"
          v-model:filters="filters"
          filterDisplay="menu"
        >
          <template #header>
            <div class="flex justify-end">
              <IconField>
                <InputIcon class="pi pi-search" />
                <InputText v-model="filters['global'].value" placeholder="Search expenses..." />
              </IconField>
            </div>
          </template>
          <Column field="id" header="ID" sortable style="width: 80px"></Column>
          <Column header="Date" sortable style="width: 120px">
            <template #body="{ data }">{{ formatDate(data.expense_date || data.date) }}</template>
          </Column>
          <Column header="Category" sortable>
            <template #body="{ data }">
              <Tag :severity="getCategorySeverity(data.category)" :value="getCategoryName(data)" />
            </template>
          </Column>
          <Column field="description" header="Description"></Column>
          <Column field="amount" header="Amount" sortable>
            <template #body="{ data }">
              {{ formatCurrency(data.amount) }}
            </template>
          </Column>
          <Column field="payment_method" header="Method">
            <template #body="{ data }">{{ getPaymentMethodLabel(data.payment_method) }}</template>
          </Column>
          <Column header="Actions" style="width: 150px">
            <template #body="{ data }">
              <div class="action-buttons flex gap-1">
                <Button icon="pi pi-pencil" text rounded severity="info" @click="openDialog(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Expense' : 'Add Expense'" modal style="width: 500px">
      <form @submit.prevent="saveExpense" class="expense-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="category_id" class="font-medium text-slate-700 text-sm">Category *</label>
          <Select v-model="form.expense_category_id" :options="categories" optionLabel="name" optionValue="id" placeholder="Select Category" class="w-full" :class="{ 'p-invalid': errors.category }" />
          <small v-if="errors.category" class="text-red-500">{{ errors.category }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="description" class="font-medium text-slate-700 text-sm">Description *</label>
          <InputText id="description" v-model="form.description" class="w-full" :class="{ 'p-invalid': errors.description }" />
          <small v-if="errors.description" class="text-red-500">{{ errors.description }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="amount" class="font-medium text-slate-700 text-sm">Amount *</label>
          <InputNumber v-model="form.amount" class="w-full" :min="1" :class="{ 'p-invalid': errors.amount }" />
          <small v-if="errors.amount" class="text-red-500">{{ errors.amount }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="expense_date" class="font-medium text-slate-700 text-sm">Date *</label>
          <DatePicker v-model="form.expense_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="payment_method" class="font-medium text-slate-700 text-sm">Payment Method</label>
          <Select v-model="form.payment_method" :options="paymentMethods" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-4">
          <Button label="Cancel" text @click="dialogVisible = false" />
          <Button label="Save" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>

    <Dialog v-model:visible="categoryDialogVisible" :header="isEditingCategory ? 'Edit Category' : 'Add Category'" modal style="width: 400px">
      <form @submit.prevent="saveCategory" class="category-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="category_name" class="font-medium text-slate-700 text-sm">Category Name *</label>
          <InputText id="category_name" v-model="categoryForm.name" class="w-full" :class="{ 'p-invalid': errors.category_name }" />
          <small v-if="errors.category_name" class="text-red-500">{{ errors.category_name }}</small>
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-4">
          <Button label="Cancel" text @click="categoryDialogVisible = false" />
          <Button label="Save" type="submit" :loading="savingCategory" />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import { FilterMatchMode } from '@primevue/core/api'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import DatePicker from 'primevue/datepicker'
import Tag from 'primevue/tag'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'

const toast = useToast()

const expenses = ref([])
const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const savingCategory = ref(false)
const dialogVisible = ref(false)
const categoryDialogVisible = ref(false)
const isEditing = ref(false)
const isEditingCategory = ref(false)
const selectedExpense = ref(null)
const selectedCategory = ref(null)

const form = ref({
  expense_category_id: null,
  description: '',
  amount: 0,
  expense_date: new Date(),
  payment_method: 'cash'
})

const categoryForm = ref({ name: '' })

const errors = ref({
  category: '',
  description: '',
  amount: '',
  category_name: '',
})

const paymentMethods = [
  { label: 'Cash', value: 'cash' },
  { label: 'Bank Transfer', value: 'bank_transfer' },
  { label: 'Mobile Banking', value: 'mobile_banking' },
  { label: 'Card', value: 'card' }
]

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const categorySeverityMap = computed(() => {
  const severities = {}
  categories.value.forEach((c, i) => {
    const colors = ['info', 'warn', 'success', 'danger', 'secondary', 'contrast']
    severities[c.id] = colors[i % colors.length]
  })
  return severities
})

const getCategoryName = (expense) => {
  if (!expense) return '—'
  if (typeof expense.category === 'object') return expense.category?.name || '—'
  if (typeof expense.category === 'string') return expense.category
  if (expense.category_id) {
    const cat = categories.value.find(c => c.id === expense.category_id)
    return cat ? cat.name : '—'
  }
  return '—'
}

const getCategorySeverity = (category) => {
  if (!category) return 'secondary'
  const catId = typeof category === 'object' ? category.id : expense?.category_id
  return categorySeverityMap.value[category.id || catId] || 'info'
}

const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-GB')
}

const formatNumber = (num) => new Intl.NumberFormat('en-BD').format(num || 0)
const formatCurrency = (amount) => `৳ ${formatNumber(amount)}`
const getPaymentMethodLabel = (method) => {
  const labels = { cash: 'Cash', bank_transfer: 'Bank Transfer', mobile_banking: 'Mobile Banking', card: 'Card' }
  return labels[method] || method || '—'
}

const totalExpenses = computed(() => expenses.value.reduce((sum, e) => sum + (e.amount || 0), 0))

const validate = () => {
  let valid = true
  errors.value = { category: '', description: '', amount: '', category_name: '' }
  if (!form.value.expense_category_id) { errors.value.category = 'Category is required.'; valid = false }
  if (!form.value.description?.trim()) { errors.value.description = 'Description is required.'; valid = false }
  if (!form.value.amount || form.value.amount <= 0) { errors.value.amount = 'Amount must be greater than 0.'; valid = false }
  return valid
}

const loadData = async () => {
  loading.value = true
  try {
    const [expensesRes, categoriesRes] = await Promise.all([
      axios.get('/expenses'),
      axios.get('/expense-categories')
    ])
    expenses.value = expensesRes.data?.data || expensesRes.data || expensesRes || []
    categories.value = categoriesRes.data?.data || categoriesRes.data || categoriesRes || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const resetErrors = () => { errors.value = { category: '', description: '', amount: '', category_name: '' } }

const openDialog = (expense = null) => {
  resetErrors()
  if (expense) {
    isEditing.value = true
    selectedExpense.value = expense
    form.value = {
      expense_category_id: expense.expense_category_id || expense.category_id,
      description: expense.description || '',
      amount: expense.amount,
      expense_date: new Date(expense.expense_date || expense.date),
      payment_method: expense.payment_method || 'cash'
    }
  } else {
    isEditing.value = false
    selectedExpense.value = null
    form.value = { expense_category_id: null, description: '', amount: 0, expense_date: new Date(), payment_method: 'cash' }
  }
  dialogVisible.value = true
}

const openCategoryDialog = (category = null) => {
  errors.value.category_name = ''
  if (category) {
    isEditingCategory.value = true
    selectedCategory.value = category
    categoryForm.value.name = category.name
  } else {
    isEditingCategory.value = false
    selectedCategory.value = null
    categoryForm.value.name = ''
  }
  categoryDialogVisible.value = true
}

const saveExpense = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const data = {
      ...form.value,
      expense_date: form.value.expense_date instanceof Date ? form.value.expense_date.toISOString().split('T')[0] : form.value.expense_date,
    }
    if (isEditing.value) {
      await axios.put(`/expenses/${selectedExpense.value.id}`, data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Expense updated.', life: 3000 })
    } else {
      await axios.post('/expenses', data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Expense recorded.', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Failed to save expense.', life: 5000 })
  } finally {
    saving.value = false
  }
}

const saveCategory = async () => {
  if (!categoryForm.value.name?.trim()) {
    errors.value.category_name = 'Category name is required.'
    return
  }
  savingCategory.value = true
  try {
    await axios.post('/expense-categories', categoryForm.value)
    toast.add({ severity: 'success', summary: 'Success', detail: 'Category added.', life: 3000 })
    categoryDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Failed to save category.', life: 5000 })
  } finally {
    savingCategory.value = false
  }
}

const confirmDelete = (expense) => {
  if (!window.confirm(`Delete "${expense.description || 'this expense'}"?`)) return
  ;(async () => {
    try {
      await axios.delete(`/expenses/${expense.id}`)
      toast.add({ severity: 'success', summary: 'Deleted', detail: 'Expense deleted.', life: 3000 })
      loadData()
    } catch (error) {
      toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete expense.', life: 4000 })
    }
  })()
}

onMounted(() => {
  loadData()
})
</script>