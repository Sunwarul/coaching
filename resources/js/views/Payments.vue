<template>
  <div class="payments-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Payments</h1>
        <p class="text-slate-500">Manage student payments</p>
      </div>
      <Button label="Add Payment" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="payments"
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
                <InputText v-model="filters['global'].value" placeholder="Search payments..." />
              </IconField>
            </div>
          </template>
          <Column field="id" header="ID" sortable style="width: 80px"></Column>
          <Column field="student.name" header="Student" sortable></Column>
          <Column field="amount" header="Amount" sortable>
            <template #body="{ data }">
              {{ formatCurrency(data.amount) }}
            </template>
          </Column>
          <Column field="paid_amount" header="Paid" sortable>
            <template #body="{ data }">
              {{ formatCurrency(data.paid_amount) }}
            </template>
          </Column>
          <Column field="due_amount" header="Due" sortable>
            <template #body="{ data }">
              <span :class="(data.due_amount || 0) > 0 ? 'text-red-500 font-semibold' : 'text-emerald-500'">
                {{ formatCurrency(data.due_amount || 0) }}
              </span>
            </template>
          </Column>
          <Column field="payment_date" header="Payment Date" sortable></Column>
          <Column field="payment_method" header="Method">
            <template #body="{ data }">
              {{ getPaymentMethodLabel(data.payment_method) }}
            </template>
          </Column>
          <Column header="Actions" style="width: 180px">
            <template #body="{ data }">
              <div class="action-buttons flex gap-1">
                <Button icon="pi pi-plus" text rounded severity="success" @click="openPaymentDialog(data)" title="Add Payment" />
                <Button icon="pi pi-pencil" text rounded severity="info" @click="openDialog(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Payment' : 'Add Payment'" modal style="width: 500px">
      <form @submit.prevent="savePayment" class="payment-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="student_id" class="font-medium text-slate-700 text-sm">Student *</label>
          <Select v-model="form.student_id" :options="students" optionLabel="name" optionValue="id" placeholder="Select Student" filter class="w-full" :class="{ 'p-invalid': errors.student_id }" />
          <small v-if="errors.student_id" class="text-red-500">{{ errors.student_id }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="amount" class="font-medium text-slate-700 text-sm">Total Amount *</label>
          <InputNumber v-model="form.amount" class="w-full" :class="{ 'p-invalid': errors.amount }" :min="0" />
          <small v-if="errors.amount" class="text-red-500">{{ errors.amount }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="paid_amount" class="font-medium text-slate-700 text-sm">Paid Amount *</label>
          <InputNumber v-model="form.paid_amount" class="w-full" :class="{ 'p-invalid': errors.paid_amount }" :min="0" />
          <small v-if="errors.paid_amount" class="text-red-500">{{ errors.paid_amount }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="payment_date" class="font-medium text-slate-700 text-sm">Payment Date *</label>
          <DatePicker v-model="form.payment_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="payment_method" class="font-medium text-slate-700 text-sm">Payment Method</label>
          <Select v-model="form.payment_method" :options="paymentMethods" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="note" class="font-medium text-slate-700 text-sm">Note</label>
          <Textarea v-model="form.note" rows="2" class="w-full" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-4">
          <Button label="Cancel" text @click="dialogVisible = false" />
          <Button label="Save" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>

    <Dialog v-model:visible="addPaymentDialogVisible" header="Add Payment" modal style="width: 400px">
      <form @submit.prevent="addPayment" class="payment-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="add_amount" class="font-medium text-slate-700 text-sm">Amount *</label>
          <InputNumber v-model="addPaymentForm.paid_amount" class="w-full" :min="0" :class="{ 'p-invalid': errors.add_amount }" />
          <small v-if="errors.add_amount" class="text-red-500">{{ errors.add_amount }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="add_date" class="font-medium text-slate-700 text-sm">Date *</label>
          <DatePicker v-model="addPaymentForm.payment_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="add_method" class="font-medium text-slate-700 text-sm">Method</label>
          <Select v-model="addPaymentForm.payment_method" :options="paymentMethods" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-4">
          <Button label="Cancel" text @click="addPaymentDialogVisible = false" />
          <Button label="Add Payment" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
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
import DatePicker from 'primevue/datepicker'
import Textarea from 'primevue/textarea'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'

const toast = useToast()

const payments = ref([])
const students = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const addPaymentDialogVisible = ref(false)
const isEditing = ref(false)
const selectedPayment = ref(null)

const form = ref({
  student_id: null,
  amount: 0,
  paid_amount: 0,
  payment_date: new Date(),
  payment_method: 'cash',
  note: ''
})

const addPaymentForm = ref({
  paid_amount: 0,
  payment_date: new Date(),
  payment_method: 'cash'
})

const errors = reactive({
  student_id: '',
  amount: '',
  paid_amount: '',
  add_amount: '',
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

const formatCurrency = (amount) => {
  return `৳ ${new Intl.NumberFormat('en-BD').format(amount || 0)}`
}

const getPaymentMethodLabel = (method) => {
  const labels = { cash: 'Cash', bank_transfer: 'Bank Transfer', mobile_banking: 'Mobile Banking', card: 'Card' }
  return labels[method] || method || '—'
}

const validatePaymentForm = () => {
  errors.student_id = ''
  errors.amount = ''
  errors.paid_amount = ''
  let valid = true
  if (!form.value.student_id) { errors.student_id = 'Student is required.'; valid = false }
  if (form.value.amount === null || form.value.amount === undefined || form.value.amount < 0) { errors.amount = 'Amount must be 0 or more.'; valid = false }
  if (form.value.paid_amount === null || form.value.paid_amount === undefined || form.value.paid_amount < 0) { errors.paid_amount = 'Paid amount must be 0 or more.'; valid = false }
  return valid
}

const loadData = async () => {
  loading.value = true
  try {
    const [paymentsRes, studentsRes] = await Promise.all([
      axios.get('/payments'),
      axios.get('/students')
    ])
    payments.value = paymentsRes.data?.data || paymentsRes.data || paymentsRes || []
    students.value = studentsRes.data?.data || studentsRes.data || studentsRes || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const resetErrors = () => {
  errors.student_id = ''
  errors.amount = ''
  errors.paid_amount = ''
  errors.add_amount = ''
}

const openDialog = (payment = null) => {
  resetErrors()
  if (payment) {
    isEditing.value = true
    selectedPayment.value = payment
    form.value = {
      student_id: payment.student_id,
      amount: payment.amount,
      paid_amount: payment.paid_amount,
      payment_date: new Date(payment.payment_date),
      payment_method: payment.payment_method || 'cash',
      note: payment.note || payment.notes || ''
    }
  } else {
    isEditing.value = false
    selectedPayment.value = null
    form.value = { student_id: null, amount: 0, paid_amount: 0, payment_date: new Date(), payment_method: 'cash', note: '' }
  }
  dialogVisible.value = true
}

const openPaymentDialog = (payment) => {
  resetErrors()
  selectedPayment.value = payment
  addPaymentForm.value = { paid_amount: 0, payment_date: new Date(), payment_method: 'cash' }
  addPaymentDialogVisible.value = true
}

const savePayment = async () => {
  if (!validatePaymentForm()) return
  saving.value = true
  try {
    const data = {
      ...form.value,
      payment_date: form.value.payment_date instanceof Date ? form.value.payment_date.toISOString().split('T')[0] : form.value.payment_date
    }
    if (isEditing.value) {
      await axios.put(`/payments/${selectedPayment.value.id}`, data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Payment updated.', life: 3000 })
    } else {
      await axios.post('/payments', data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Payment recorded.', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Failed to save payment.', life: 5000 })
  } finally {
    saving.value = false
  }
}

const addPayment = async () => {
  if (!addPaymentForm.value.paid_amount || addPaymentForm.value.paid_amount <= 0) {
    errors.add_amount = 'Amount must be greater than 0.'
    return
  }
  errors.add_amount = ''
  saving.value = true
  try {
    const data = {
      ...addPaymentForm.value,
      payment_date: addPaymentForm.value.payment_date instanceof Date ? addPaymentForm.value.payment_date.toISOString().split('T')[0] : addPaymentForm.value.payment_date,
      student_id: selectedPayment.value.student_id,
      amount: selectedPayment.value.amount
    }
    await axios.post(`/payments/${selectedPayment.value.id}/add-payment`, data)
    toast.add({ severity: 'success', summary: 'Success', detail: 'Partial payment added.', life: 3000 })
    addPaymentDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.response?.data?.message || 'Failed to add payment.', life: 5000 })
  } finally {
    saving.value = false
  }
}

const confirmDelete = (payment) => {
  if (!window.confirm(`Delete payment record for ${payment.student?.name || 'this student'}?`)) return
  deletePayment(payment)
}

const deletePayment = async (payment) => {
  try {
    await axios.delete(`/payments/${payment.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Payment deleted.', life: 3000 })
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete payment.', life: 4000 })
  }
}

onMounted(() => {
  loadData()
})
</script>