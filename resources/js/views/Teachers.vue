<template>
  <div class="teachers-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Teachers</h1>
        <p class="text-slate-500">Manage teacher records</p>
      </div>
      <Button label="Add Teacher" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="teachers"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 60rem"
        >
          <Column field="id" header="ID" sortable style="width: 70px"></Column>
          <Column field="name" header="Name" sortable></Column>
          <Column field="phone" header="Phone" sortable></Column>
          <Column field="email" header="Email">
            <template #body="{ data }">{{ data.email || '—' }}</template>
          </Column>
          <Column field="qualification" header="Qualification">
            <template #body="{ data }">{{ data.qualification || '—' }}</template>
          </Column>
          <Column field="role" header="Role" sortable>
            <template #body="{ data }">
              <Tag :value="data.role || 'Teacher'" />
            </template>
          </Column>
          <Column header="Status" style="width: 100px">
            <template #body="{ data }">
              <Tag :value="data.is_active ? 'Active' : 'Inactive'" :severity="data.is_active ? 'success' : 'secondary'" />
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

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Teacher' : 'Add Teacher'" modal style="width: 520px">
      <form @submit.prevent="saveTeacher" class="teacher-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="name" class="font-medium text-slate-700 text-sm">Name *</label>
          <InputText id="name" v-model="form.name" class="w-full" :invalid="errors.name" />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="phone" class="font-medium text-slate-700 text-sm">Phone *</label>
            <InputMask id="phone" v-model="form.phone" mask="99999999999" slotChar="01XXXXXXXXX" placeholder="01XXXXXXXXX" class="w-full" :invalid="errors.phone" />
            <small v-if="errors.phone" class="text-red-500">{{ errors.phone }}</small>
          </div>
          <div class="field flex flex-col gap-2">
            <label for="email" class="font-medium text-slate-700 text-sm">Email</label>
            <InputText id="email" v-model="form.email" type="email" class="w-full" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="qualification" class="font-medium text-slate-700 text-sm">Qualification</label>
            <InputText id="qualification" v-model="form.qualification" class="w-full" />
          </div>
          <div class="field flex flex-col gap-2">
            <label for="role" class="font-medium text-slate-700 text-sm">Role</label>
            <Select id="role" v-model="form.role" :options="roleOptions" placeholder="Select Role" class="w-full" showClear />
          </div>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="institution" class="font-medium text-slate-700 text-sm">Institution</label>
          <InputText id="institution" v-model="form.institution" class="w-full" />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="address" class="font-medium text-slate-700 text-sm">Address</label>
          <Textarea id="address" v-model="form.address" rows="2" class="w-full" />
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
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import InputMask from 'primevue/inputmask'

const toast = useToast()
const confirm = useConfirm()

const teachers = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const selectedTeacher = ref(null)

const form = ref({
  name: '',
  phone: '',
  email: '',
  qualification: '',
  role: 'Teacher',
  institution: '',
  address: ''
})

const errors = ref({})
const roleOptions = ['Teacher', 'Staff', 'Admin']

const loadTeachers = async () => {
  loading.value = true
  try {
    const response = await axios.get('/teachers')
    teachers.value = response.data?.data ?? response.data ?? []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load teachers.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const openDialog = (teacher = null) => {
  errors.value = {}
  if (teacher) {
    isEditing.value = true
    selectedTeacher.value = teacher
    form.value = {
      name: teacher.name,
      phone: teacher.phone,
      email: teacher.email || '',
      qualification: teacher.qualification || '',
      role: teacher.role || 'Teacher',
      institution: teacher.institution || '',
      address: teacher.address || ''
    }
  } else {
    isEditing.value = false
    selectedTeacher.value = null
    form.value = { name: '', phone: '', email: '', qualification: '', role: 'Teacher', institution: '', address: '' }
  }
  dialogVisible.value = true
}

const validate = () => {
  errors.value = {}
  if (!form.value.name?.trim()) errors.value.name = 'Name is required.'
  if (!form.value.phone?.trim()) errors.value.phone = 'Phone is required.'
  return Object.keys(errors.value).length === 0
}

const saveTeacher = async () => {
  if (!validate()) return
  saving.value = true
  try {
    if (isEditing.value) {
      await axios.put(`/teachers/${selectedTeacher.value.id}`, form.value)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Teacher updated successfully.', life: 3000 })
    } else {
      await axios.post('/teachers', form.value)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Teacher created successfully.', life: 3000 })
    }
    dialogVisible.value = false
    loadTeachers()
  } catch (error) {
    const msg = error.response?.data?.message || Object.values(error.response?.data?.errors ?? {}).flat()[0] || 'Failed to save teacher.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 4000 })
  } finally {
    saving.value = false
  }
}

const confirmDelete = (teacher) => {
  confirm.require({
    message: `Delete teacher "${teacher.name}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => doDelete(teacher)
  })
}

const doDelete = async (teacher) => {
  try {
    await axios.delete(`/teachers/${teacher.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Teacher deleted successfully.', life: 3000 })
    loadTeachers()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete teacher.', life: 4000 })
  }
}

onMounted(() => {
  loadTeachers()
})
</script>