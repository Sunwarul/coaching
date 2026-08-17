<template>
  <div class="courses-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Courses</h1>
        <p class="text-slate-500">Manage courses and subjects</p>
      </div>
      <Button label="Add Course" icon="pi pi-plus" @click="openDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="courses"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 50rem"
        >
          <Column field="id" header="ID" sortable style="width: 80px"></Column>
          <Column field="name" header="Name" sortable></Column>
          <Column field="code" header="Code" sortable></Column>
          <Column field="level" header="Level" sortable></Column>
          <Column field="fee" header="Fee (৳)" sortable>
            <template #body="{ data }">
              {{ data.fee ? formatNumber(data.fee) : '—' }}
            </template>
          </Column>
          <Column field="description" header="Description">
            <template #body="{ data }">
              {{ data.description ? (data.description.length > 60 ? data.description.slice(0, 60) + '…' : data.description) : '—' }}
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
                <Button icon="pi pi-pencil" text rounded severity="info" @click="openDialog(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="dialogVisible" :header="isEditing ? 'Edit Course' : 'Add Course'" modal style="width: 500px">
      <form @submit.prevent="saveCourse" class="course-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="name" class="font-medium text-slate-700 text-sm">Name *</label>
          <InputText id="name" v-model="form.name" class="w-full" :invalid="errors.name" />
          <small v-if="errors.name" class="text-red-500">{{ errors.name }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="code" class="font-medium text-slate-700 text-sm">Code *</label>
          <InputText id="code" v-model="form.code" class="w-full" :invalid="errors.code" />
          <small v-if="errors.code" class="text-red-500">{{ errors.code }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="level" class="font-medium text-slate-700 text-sm">Level</label>
          <Select id="level" v-model="form.level" :options="levelOptions" placeholder="Select Level" class="w-full" showClear />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="fee" class="font-medium text-slate-700 text-sm">Monthly Fee (৳)</label>
          <InputNumber id="fee" v-model="form.fee" class="w-full" :min="0" />
        </div>
        <div class="field flex flex-col gap-2">
          <label for="description" class="font-medium text-slate-700 text-sm">Description</label>
          <Textarea id="description" v-model="form.description" rows="3" class="w-full" />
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
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'

const toast = useToast()
const confirm = useConfirm()

const courses = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const selectedCourse = ref(null)

const form = ref({
  name: '',
  code: '',
  level: null,
  fee: null,
  description: ''
})

const errors = ref({})

const levelOptions = ['SSC', 'HSC', 'University', 'Job', 'Language', 'Other']

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-BD').format(num || 0)
}

const loadCourses = async () => {
  loading.value = true
  try {
    const response = await axios.get('/courses')
    courses.value = response.data?.data ?? response.data ?? []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load courses.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const openDialog = (course = null) => {
  errors.value = {}
  if (course) {
    isEditing.value = true
    selectedCourse.value = course
    form.value = {
      name: course.name,
      code: course.code,
      level: course.level || null,
      fee: course.fee ? parseFloat(course.fee) : null,
      description: course.description || ''
    }
  } else {
    isEditing.value = false
    selectedCourse.value = null
    form.value = { name: '', code: '', level: null, fee: null, description: '' }
  }
  dialogVisible.value = true
}

const validate = () => {
  errors.value = {}
  if (!form.value.name?.trim()) errors.value.name = 'Name is required.'
  if (!form.value.code?.trim()) errors.value.code = 'Code is required.'
  return Object.keys(errors.value).length === 0
}

const saveCourse = async () => {
  if (!validate()) return
  saving.value = true
  try {
    const payload = { ...form.value }
    if (!payload.level) payload.level = 'SSC'
    if (!payload.fee) payload.fee = 0

    if (isEditing.value) {
      await axios.put(`/courses/${selectedCourse.value.id}`, payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Course updated successfully.', life: 3000 })
    } else {
      await axios.post('/courses', payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Course created successfully.', life: 3000 })
    }
    dialogVisible.value = false
    loadCourses()
  } catch (error) {
    const msg = error.response?.data?.message || error.response?.data?.errors ? Object.values(error.response?.data?.errors ?? {}).flat()[0] : 'Failed to save course.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 4000 })
  } finally {
    saving.value = false
  }
}

const confirmDelete = (course) => {
  confirm.require({
    message: `Are you sure you want to delete "${course.name}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteCourse(course)
  })
}

const deleteCourse = async (course) => {
  try {
    await axios.delete(`/courses/${course.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Course deleted successfully.', life: 3000 })
    loadCourses()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete course.', life: 4000 })
  }
}

onMounted(() => {
  loadCourses()
})
</script>