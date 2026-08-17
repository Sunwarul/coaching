<template>
  <div class="students-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Students</h1>
        <p class="text-slate-500">Manage student records</p>
      </div>
      <Button label="Add Student" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="students"
          :loading="loading"
          :paginator="true"
          :rows="10"
          :rowsPerPageOptions="[5, 10, 25, 50]"
          stripedRows
          tableStyle="min-width: 50rem"
          v-model:filters="filters"
          filterDisplay="menu"
        >
          <template #header>
            <div class="flex justify-end">
              <IconField>
                <InputIcon class="pi pi-search" />
                <InputText v-model="filters['global'].value" placeholder="Search students..." />
              </IconField>
            </div>
          </template>
          <Column field="id" header="ID" sortable style="width: 80px"></Column>
          <Column field="name" header="Name" sortable></Column>
          <Column field="phone" header="Phone" sortable></Column>
          <Column field="email" header="Email" sortable></Column>
          <Column field="address" header="Address" sortable></Column>
          <Column header="Status" style="width: 100px">
            <template #body="{ data }">
              <Tag :severity="getStatusSeverity(data.status)" :value="data.status || 'active'" />
            </template>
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

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Student' : 'Add Student'" modal style="width: 500px">
      <form @submit.prevent="saveStudent" class="student-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="name" class="font-medium text-slate-700 text-sm">Name *</label>
          <InputText id="name" v-model="form.name" class="w-full" :class="{ 'p-invalid': errors.name }" />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="phone" class="font-medium text-slate-700 text-sm">Phone *</label>
          <InputText id="phone" v-model="form.phone" class="w-full" :class="{ 'p-invalid': errors.phone }" />
          <small v-if="errors.phone" class="text-red-500">{{ errors.phone }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="email" class="font-medium text-slate-700 text-sm">Email</label>
          <InputText id="email" v-model="form.email" type="email" class="w-full" />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="address" class="font-medium text-slate-700 text-sm">Address</label>
          <Textarea id="address" v-model="form.address" rows="3" class="w-full" />
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-4">
          <Button label="Cancel" text @click="dialogVisible = false" />
          <Button label="Save" type="submit" :loading="saving" />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import axios from 'axios'
import { FilterMatchMode } from '@primevue/core/api'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { getStatusSeverity as utilsGetStatusSeverity } from '@/../packages/shared/src/utils.js'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Tag from 'primevue/tag'

const toast = useToast()
const confirm = useConfirm()

const students = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const selectedStudent = ref(null)

const form = ref({
  name: '',
  phone: '',
  email: '',
  address: '',
})

const errors = reactive({
  name: '',
  phone: '',
})

const getStatusSeverity = (status) => {
  const map = { active: 'success', inactive: 'secondary', graduated: 'info' }
  return map[status] || 'secondary'
}

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const validate = () => {
  errors.name = ''
  errors.phone = ''
  let isValid = true

  if (!form.value.name.trim()) {
    errors.name = 'Name is required.'
    isValid = false
  }
  if (!form.value.phone.trim()) {
    errors.phone = 'Phone is required.'
    isValid = false
  } else if (!/^(\+88)?01[3-9]\d{8}$/.test(form.value.phone.replace(/\s/g, ''))) {
    errors.phone = 'Invalid Bangladesh phone number.'
    isValid = false
  }
  return isValid
}

const loadStudents = async () => {
  loading.value = true
  try {
    const response = await axios.get('/students')
    students.value = response.data?.data || response.data || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load students.', life: 4000 })
    students.value = []
  } finally {
    loading.value = false
  }
}

const openDialog = (student = null) => {
  errors.name = ''
  errors.phone = ''
  if (student) {
    isEditing.value = true
    selectedStudent.value = student
    form.value = {
      name: student.name || '',
      phone: student.phone || '',
      email: student.email || '',
      address: student.address || '',
    }
  } else {
    isEditing.value = false
    selectedStudent.value = null
    form.value = { name: '', phone: '', email: '', address: '' }
  }
  dialogVisible.value = true
}

const saveStudent = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const data = { ...form.value }
    if (isEditing.value) {
      await axios.put(`/students/${selectedStudent.value.id}`, data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Student updated successfully.', life: 3000 })
    } else {
      await axios.post('/students', data)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Student created successfully.', life: 3000 })
    }
    dialogVisible.value = false
    loadStudents()
  } catch (error) {
    const msg = error.response?.data?.message || error.response?.data?.errors?.name?.[0] || 'Failed to save student.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 5000 })
  } finally {
    saving.value = false
  }
}

const confirmDelete = (student) => {
  confirm.require({
    message: `Are you sure you want to delete "${student.name}"?`,
    header: 'Confirm Deletion',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteStudent(student),
  })
}

const deleteStudent = async (student) => {
  try {
    await axios.delete(`/students/${student.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Student deleted successfully.', life: 3000 })
    loadStudents()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete student.', life: 4000 })
  }
}

onMounted(() => {
  loadStudents()
})
</script>