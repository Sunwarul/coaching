<template>
  <div class="batches-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Batches</h1>
        <p class="text-slate-500">Manage batch schedules</p>
      </div>
      <Button label="Add Batch" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="batches"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 60rem"
        >
          <Column field="id" header="ID" sortable style="width: 70px"></Column>
          <Column field="name" header="Name" sortable></Column>
          <Column header="Course" sortable>
            <template #body="{ data }">{{ data.course?.name || '—' }}</template>
          </Column>
          <Column header="Teacher">
            <template #body="{ data }">{{ data.teacher?.name || '—' }}</template>
          </Column>
          <Column field="batch_code" header="Batch Code" sortable></Column>
          <Column field="shift" header="Shift" sortable>
            <template #body="{ data }">{{ data.shift || '—' }}</template>
          </Column>
          <Column field="start_date" header="Start Date" sortable>
            <template #body="{ data }">{{ data.start_date || '—' }}</template>
          </Column>
          <Column header="Seats" sortable>
            <template #body="{ data }">{{ data.current_seats ?? 0 }}/{{ data.seat_limit ?? 30 }}</template>
          </Column>
          <Column header="Status" style="width: 100px">
            <template #body="{ data }">
              <Tag :value="data.is_active ? 'Active' : 'Inactive'" :severity="data.is_active ? 'success' : 'secondary'" />
            </template>
          </Column>
          <Column header="Actions" style="width: 130px">
            <template #body="{ data }">
              <div class="action-buttons flex gap-1">
                <Button icon="pi pi-pencil" text rounded severity="info" size="small" @click="openDialog(data)" />
                <Button icon="pi pi-users" text rounded severity="help" size="small" @click="viewStudents(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" size="small" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Batch' : 'Add Batch'" modal style="width: 520px">
      <form @submit.prevent="saveBatch" class="batch-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="name" class="font-medium text-slate-700 text-sm">Name *</label>
          <InputText id="name" v-model="form.name" class="w-full" :invalid="errors.name" />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="course_id" class="font-medium text-slate-700 text-sm">Course *</label>
          <Select id="course_id" v-model="form.course_id" :options="courses" optionLabel="name" optionValue="id" placeholder="Select Course" class="w-full" :invalid="errors.course_id" />
          <small v-if="errors.course_id" class="text-red-500">{{ errors.course_id }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="teacher_id" class="font-medium text-slate-700 text-sm">Teacher</label>
          <Select id="teacher_id" v-model="form.teacher_id" :options="teachers" optionLabel="name" optionValue="id" placeholder="Select Teacher" class="w-full" showClear />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="shift" class="font-medium text-slate-700 text-sm">Shift</label>
            <Select id="shift" v-model="form.shift" :options="shiftOptions" placeholder="Select Shift" class="w-full" showClear />
          </div>
          <div class="field flex flex-col gap-2">
            <label for="start_date" class="font-medium text-slate-700 text-sm">Start Date</label>
            <DatePicker id="start_date" v-model="form.start_date" dateFormat="yy-mm-dd" class="w-full" showIcon />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="start_time" class="font-medium text-slate-700 text-sm">Start Time</label>
            <InputMask id="start_time" v-model="form.start_time" mask="99:99" slotChar="HH:MM" placeholder="09:00" class="w-full" />
          </div>
          <div class="field flex flex-col gap-2">
            <label for="end_time" class="font-medium text-slate-700 text-sm">End Time</label>
            <InputMask id="end_time" v-model="form.end_time" mask="99:99" slotChar="HH:MM" placeholder="11:00" class="w-full" />
          </div>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="seat_limit" class="font-medium text-slate-700 text-sm">Seat Limit</label>
          <InputNumber id="seat_limit" v-model="form.seat_limit" class="w-full" :min="1" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-2">
          <Button label="Cancel" text @click="dialogVisible = false" />
          <Button label="Save" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>

    <Dialog v-model:visible="studentsDialogVisible" header="Batch Students" modal style="width: 600px">
      <div v-if="loadingStudents" class="text-center py-8">
        <i class="pi pi-spin pi-spinner text-2xl text-slate-400"></i>
      </div>
      <DataTable v-else-if="batchStudents.length" :value="batchStudents" stripedRows>
        <Column field="name" header="Name"></Column>
        <Column field="phone" header="Phone"></Column>
        <Column field="email" header="Email">
          <template #body="{ data }">{{ data.email || '—' }}</template>
        </Column>
      </DataTable>
      <div v-else class="empty-state text-center py-8 text-slate-400">No students enrolled in this batch.</div>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import InputMask from 'primevue/inputmask'
import InputNumber from 'primevue/inputnumber'

const toast = useToast()
const confirm = useConfirm()

const batches = ref([])
const courses = ref([])
const teachers = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const studentsDialogVisible = ref(false)
const loadingStudents = ref(false)
const isEditing = ref(false)
const selectedBatch = ref(null)
const batchStudents = ref([])

const form = ref({
  name: '',
  course_id: null,
  teacher_id: null,
  shift: null,
  start_date: null,
  start_time: '',
  end_time: '',
  seat_limit: 30
})

const errors = ref({})
const shiftOptions = ['Morning', 'Evening', 'Afternoon', 'Night']

const loadData = async () => {
  loading.value = true
  try {
    const [batchesRes, coursesRes, teachersRes] = await Promise.all([
      axios.get('/batches'),
      axios.get('/courses'),
      axios.get('/teachers')
    ])
    batches.value = batchesRes.data?.data ?? batchesRes.data ?? []
    courses.value = coursesRes.data?.data ?? coursesRes.data ?? []
    teachers.value = teachersRes.data?.data ?? teachersRes.data ?? []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const openDialog = (batch = null) => {
  errors.value = {}
  if (batch) {
    isEditing.value = true
    selectedBatch.value = batch
    form.value = {
      name: batch.name,
      course_id: batch.course_id,
      teacher_id: batch.teacher_id || null,
      shift: batch.shift || null,
      start_date: batch.start_date ? new Date(batch.start_date) : null,
      start_time: batch.start_time || '',
      end_time: batch.end_time || '',
      seat_limit: batch.seat_limit ?? 30
    }
  } else {
    isEditing.value = false
    selectedBatch.value = null
    form.value = { name: '', course_id: null, teacher_id: null, shift: null, start_date: null, start_time: '', end_time: '', seat_limit: 30 }
  }
  dialogVisible.value = true
}

const validate = () => {
  errors.value = {}
  if (!form.value.name?.trim()) errors.value.name = 'Name is required.'
  if (!form.value.course_id) errors.value.course_id = 'Course is required.'
  return Object.keys(errors.value).length === 0
}

const saveBatch = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      course_id: form.value.course_id,
      teacher_id: form.value.teacher_id || undefined,
      shift: form.value.shift || undefined,
      start_date: form.value.start_date ? new Date(form.value.start_date).toISOString().split('T')[0] : undefined,
      start_time: form.value.start_time || undefined,
      end_time: form.value.end_time || undefined,
      seat_limit: form.value.seat_limit || undefined
    }
    if (isEditing.value) {
      await axios.put(`/batches/${selectedBatch.value.id}`, payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Batch updated successfully.', life: 3000 })
    } else {
      await axios.post('/batches', payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Batch created successfully.', life: 3000 })
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    const msg = error.response?.data?.message || Object.values(error.response?.data?.errors ?? {}).flat()[0] || 'Failed to save batch.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 4000 })
  } finally {
    saving.value = false
  }
}

const viewStudents = async (batch) => {
  selectedBatch.value = batch
  loadingStudents.value = true
  studentsDialogVisible.value = true
  try {
    const response = await axios.get(`/batches/${batch.id}/students`)
    batchStudents.value = response.data?.data ?? response.data ?? []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load students.', life: 4000 })
    batchStudents.value = []
  } finally {
    loadingStudents.value = false
  }
}

const confirmDelete = (batch) => {
  confirm.require({
    message: `Delete batch "${batch.name}"? This cannot be undone.`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => doDelete(batch)
  })
}

const doDelete = async (batch) => {
  try {
    await axios.delete(`/batches/${batch.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Batch deleted successfully.', life: 3000 })
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete batch.', life: 4000 })
  }
}

onMounted(() => {
  loadData()
})
</script>