<template>
  <div class="enrollments-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Enrollments</h1>
        <p class="text-slate-500">Manage student enrollments in batches</p>
      </div>
      <Button label="Add Enrollment" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="enrollments"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 65rem"
        >
          <Column field="id" header="ID" sortable style="width: 70px"></Column>
          <Column field="student.name" header="Student" sortable></Column>
          <Column field="student.phone" header="Phone">
            <template #body="{ data }">{{ data.student?.phone || '—' }}</template>
          </Column>
          <Column field="batch.name" header="Batch" sortable></Column>
          <Column header="Course">
            <template #body="{ data }">{{ data.batch?.course?.name || '—' }}</template>
          </Column>
          <Column field="enrollment_date" header="Enrolled On" sortable>
            <template #body="{ data }">{{ data.enrollment_date || '—' }}</template>
          </Column>
          <Column field="status" header="Status" sortable>
            <template #body="{ data }">
              <Tag :value="capitalize(data.status)" :severity="getStatusSeverity(data.status)" />
            </template>
          </Column>
          <Column header="Actions" style="width: 110px">
            <template #body="{ data }">
              <div class="action-buttons flex gap-1">
                <Button icon="pi pi-pencil" text rounded severity="info" size="small" @click="openDialog(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" size="small" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Enrollment' : 'Add Enrollment'" modal style="width: 500px">
      <form @submit.prevent="saveEnrollment" class="enrollment-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="student_id" class="font-medium text-slate-700 text-sm">Student *</label>
          <Select id="student_id" v-model="form.student_id" :options="students" optionLabel="name" optionValue="id" placeholder="Select Student" filter class="w-full" :invalid="errors.student_id" />
          <small v-if="errors.student_id" class="text-red-500">{{ errors.student_id }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="batch_id" class="font-medium text-slate-700 text-sm">Batch *</label>
          <Select id="batch_id" v-model="form.batch_id" :options="batchOptions" optionLabel="displayName" optionValue="id" placeholder="Select Batch" filter class="w-full" :invalid="errors.batch_id" />
          <small v-if="errors.batch_id" class="text-red-500">{{ errors.batch_id }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="enrollment_date" class="font-medium text-slate-700 text-sm">Enrollment Date *</label>
          <DatePicker id="enrollment_date" v-model="form.enrollment_date" dateFormat="yy-mm-dd" showIcon class="w-full" />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="monthly_fee" class="font-medium text-slate-700 text-sm">Monthly Fee (৳) *</label>
          <InputNumber id="monthly_fee" v-model="form.monthly_fee" class="w-full" :min="0" :invalid="errors.monthly_fee" />
          <small v-if="errors.monthly_fee" class="text-red-500">{{ errors.monthly_fee }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="status" class="font-medium text-slate-700 text-sm">Status</label>
          <Select id="status" v-model="form.status" :options="statusOptions" optionLabel="label" optionValue="value" class="w-full" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-2">
          <Button label="Cancel" text @click="dialogVisible = false" />
          <Button label="Save" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'

const toast = useToast()
const confirm = useConfirm()

const enrollments = ref([])
const students = ref([])
const batches = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const selectedEnrollment = ref(null)

const form = ref({
  student_id: null,
  batch_id: null,
  enrollment_date: new Date(),
  monthly_fee: 0,
  status: 'active'
})

const errors = ref({})
const statusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' }
]

const batchOptions = computed(() =>
  batches.value.map(b => ({
    ...b,
    displayName: `${b.name} — ${b.course?.name || ''}`
  }))
)

const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''

const getStatusSeverity = (status) => {
  const map = { active: 'success', inactive: 'secondary', completed: 'info', cancelled: 'danger' }
  return map[status] || 'secondary'
}

const loadData = async () => {
  loading.value = true
  try {
    const [enrollmentsRes, studentsRes, batchesRes] = await Promise.all([
      axios.get('/enrollments'),
      axios.get('/students'),
      axios.get('/batches')
    ])
    enrollments.value = enrich(enrollmentsRes.data)
    const rawStudents = studentsRes.data?.data ?? studentsRes.data ?? []
    students.value = rawStudents
    batches.value = (batchesRes.data?.data ?? batchesRes.data ?? []).map(b => ({
      ...b,
      course: b.course || {}
    }))
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const enrich = (data) => {
  if (Array.isArray(data)) return data
  if (data?.data) return data.data
  return []
}

const openDialog = (enrollment = null) => {
  errors.value = {}
  if (enrollment) {
    isEditing.value = true
    selectedEnrollment.value = enrollment
    form.value = {
      student_id: enrollment.student_id,
      batch_id: enrollment.batch_id,
      enrollment_date: enrollment.enrollment_date ? new Date(enrollment.enrollment_date) : new Date(),
      monthly_fee: enrollment.monthly_fee ?? 0,
      status: enrollment.status || 'active'
    }
  } else {
    isEditing.value = false
    selectedEnrollment.value = null
    form.value = { student_id: null, batch_id: null, enrollment_date: new Date(), monthly_fee: 0, status: 'active' }
  }
  dialogVisible.value = true
}

const validate = () => {
  errors.value = {}
  if (!form.value.student_id) errors.value.student_id = 'Student is required.'
  if (!form.value.batch_id) errors.value.batch_id = 'Batch is required.'
  if (form.value.monthly_fee < 0) errors.value.monthly_fee = 'Fee must be 0 or greater.'
  return Object.keys(errors.value).length === 0
}

const saveEnrollment = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      student_id: form.value.student_id,
      batch_id: form.value.batch_id,
      enrollment_date: form.value.enrollment_date.toISOString().split('T')[0],
      monthly_fee: form.value.monthly_fee ?? 0,
      status: form.value.status
    }
    if (isEditing.value) {
      await axios.put(`/enrollments/${selectedEnrollment.value.id}`, payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Enrollment updated.', life: 3000 })
    } else {
      await axios.post('/enrollments', payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Enrolled successfully.', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    const msg = error.response?.data?.message || Object.values(error.response?.data?.errors ?? {}).flat()[0] || 'Failed to save enrollment.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 4000 })
  } finally {
    saving.value = false
  }
}

const confirmDelete = (enrollment) => {
  confirm.require({
    message: `Remove enrollment for "${enrollment.student?.name || 'this student'}" in "${enrollment.batch?.name}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => doDelete(enrollment)
  })
}

const doDelete = async (enrollment) => {
  try {
    await axios.delete(`/enrollments/${enrollment.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Enrollment removed.', life: 3000 })
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete enrollment.', life: 4000 })
  }
}

onMounted(() => {
  loadData()
})
</script>