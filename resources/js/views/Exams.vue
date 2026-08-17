<template>
  <div class="exams-page max-w-7xl mx-auto">
    <div class="page-header flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Exams</h1>
        <p class="text-slate-500">Manage exams and marks</p>
      </div>
      <Button label="Add Exam" icon="pi pi-plus" @click="openExamDialog()" />
    </div>

    <Card>
      <template #content>
        <DataTable
          :value="exams"
          :loading="loading"
          :paginator="true"
          :rows="10"
          stripedRows
          tableStyle="min-width: 65rem"
        >
          <Column field="id" header="ID" sortable style="width: 70px"></Column>
          <Column field="title" header="Title" sortable></Column>
          <Column header="Batch">
            <template #body="{ data }">{{ data.batch?.name || '—' }}</template>
          </Column>
          <Column field="type" header="Type" sortable>
            <template #body="{ data }">
              <Tag :value="data.type ? capitalize(data.type.replace('_', ' ')) : '—'" />
            </template>
          </Column>
          <Column field="exam_date" header="Date" sortable>
            <template #body="{ data }">{{ data.exam_date || '—' }}</template>
          </Column>
          <Column header="Marks">
            <template #body="{ data }">{{ data.total_mark ?? 100 }}</template>
          </Column>
          <Column header="Actions" style="width: 150px">
            <template #body="{ data }">
              <div class="action-buttons flex gap-1">
                <Button icon="pi pi-list" text rounded severity="success" @click="openMarksDialog(data)" title="Manage Marks" />
                <Button icon="pi pi-pencil" text rounded severity="info" @click="openExamDialog(data)" />
                <Button icon="pi pi-trash" text rounded severity="danger" @click="confirmDelete(data)" />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <Dialog v-model:visible="examDialogVisible" :header="isEditingExam ? 'Edit Exam' : 'Add Exam'" modal style="width: 520px">
      <form @submit.prevent="saveExam" class="exam-form flex flex-col gap-4">
        <div class="field flex flex-col gap-2">
          <label for="title" class="font-medium text-slate-700 text-sm">Title *</label>
          <InputText id="title" v-model="examForm.title" class="w-full" :invalid="errors.title" />
          <small v-if="errors.title" class="text-red-500">{{ errors.title }}</small>
        </div>
        <div class="field flex flex-col gap-2">
          <label for="batch_id" class="font-medium text-slate-700 text-sm">Batch *</label>
          <Select v-model="examForm.batch_id" :options="batches" optionLabel="name" optionValue="id" placeholder="Select Batch" class="w-full" :invalid="errors.batch_id" />
          <small v-if="errors.batch_id" class="text-red-500">{{ errors.batch_id }}</small>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="type" class="font-medium text-slate-700 text-sm">Type</label>
            <Select v-model="examForm.type" :options="typeOptions" placeholder="Select Type" class="w-full" showClear />
          </div>
          <div class="field flex flex-col gap-2">
            <label for="exam_date" class="font-medium text-slate-700 text-sm">Date *</label>
            <DatePicker v-model="examForm.exam_date" dateFormat="yy-mm-dd" showIcon class="w-full" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="field flex flex-col gap-2">
            <label for="total_mark" class="font-medium text-slate-700 text-sm">Total Marks</label>
            <InputNumber v-model="examForm.total_mark" :min="1" class="w-full" />
          </div>
          <div class="field flex flex-col gap-2">
            <label for="passing_mark" class="font-medium text-slate-700 text-sm">Passing Marks</label>
            <InputNumber v-model="examForm.passing_mark" :min="0" class="w-full" />
          </div>
        </div>
        <div class="dialog-actions flex justify-end gap-2 mt-2">
          <Button label="Cancel" text @click="examDialogVisible = false" />
          <Button label="Save" type="submit" :loading="savingExam" />
        </div>
      </form>
    </Dialog>

    <Dialog v-model:visible="marksDialogVisible" :header="`Manage Marks — ${selectedExam?.title}`" modal style="width: 700px">
      <div class="marks-form">
        <DataTable v-if="examStudents.length" :value="examStudents" stripedRows>
          <Column field="name" header="Student"></Column>
          <Column field="phone" header="Phone">
            <template #body="{ data }">{{ data.phone || '—' }}</template>
          </Column>
          <Column header="Marks">
            <template #body="{ data }">
              <InputNumber
                v-model="data.marks"
                :min="0"
                :max="selectedExam?.total_mark ?? 100"
                class="w-28"
              />
            </template>
          </Column>
        </DataTable>
        <div v-else-if="!loadingStudents" class="empty-state text-center py-8 text-slate-400">No students found in this batch.</div>
        <div v-if="examStudents.length" class="dialog-actions flex justify-end gap-2 mt-6">
          <Button label="Cancel" text @click="marksDialogVisible = false" />
          <Button label="Save Marks" :loading="savingMarks" @click="saveMarks" />
        </div>
      </div>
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
import Select from 'primevue/select'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import DatePicker from 'primevue/datepicker'

const toast = useToast()
const confirm = useConfirm()

const exams = ref([])
const batches = ref([])
const examStudents = ref([])
const loading = ref(false)
const loadingStudents = ref(false)
const savingExam = ref(false)
const savingMarks = ref(false)
const examDialogVisible = ref(false)
const marksDialogVisible = ref(false)
const isEditingExam = ref(false)
const selectedExam = ref(null)
const selectedExamForMarks = ref(null)

const examForm = ref({
  title: '',
  batch_id: null,
  type: null,
  exam_date: new Date(),
  total_mark: 100,
  passing_mark: 33
})

const errors = ref({})
const typeOptions = ['weekly', 'monthly', 'model_test', 'final', 'quiz']
const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''

const loadData = async () => {
  loading.value = true
  try {
    const [examsRes, batchesRes] = await Promise.all([
      axios.get('/exams'),
      axios.get('/batches')
    ])
    const rawExams = examsRes.data?.data ?? examsRes.data ?? []
    exams.value = rawExams
    batches.value = batchesRes.data?.data ?? batchesRes.data ?? []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data.', life: 4000 })
  } finally {
    loading.value = false
  }
}

const openExamDialog = (exam = null) => {
  errors.value = {}
  if (exam) {
    isEditingExam.value = true
    selectedExam.value = exam
    examForm.value = {
      title: exam.title,
      batch_id: exam.batch_id,
      type: exam.type || null,
      exam_date: new Date(exam.exam_date),
      total_mark: exam.total_mark ?? 100,
      passing_mark: exam.passing_mark ?? 33
    }
  } else {
    isEditingExam.value = false
    selectedExam.value = null
    examForm.value = { title: '', batch_id: null, type: null, exam_date: new Date(), total_mark: 100, passing_mark: 33 }
  }
  examDialogVisible.value = true
}

const validate = () => {
  errors.value = {}
  if (!examForm.value.title?.trim()) errors.value.title = 'Title is required.'
  if (!examForm.value.batch_id) errors.value.batch_id = 'Batch is required.'
  return Object.keys(errors.value).length === 0
}

const saveExam = async () => {
  if (!validate()) return
  savingExam.value = true
  try {
    const payload = {
      ...examForm.value,
      type: examForm.value.type || 'weekly',
      exam_date: examForm.value.exam_date.toISOString().split('T')[0]
    }
    if (isEditingExam.value) {
      await axios.put(`/exams/${selectedExam.value.id}`, payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Exam updated.', life: 3000 })
    } else {
      await axios.post('/exams', payload)
      toast.add({ severity: 'success', summary: 'Success', detail: 'Exam created.', life: 3000 })
    }
    examDialogVisible.value = false
    loadData()
  } catch (error) {
    const msg = error.response?.data?.message || Object.values(error.response?.data?.errors ?? {}).flat()[0] || 'Failed to save exam.'
    toast.add({ severity: 'error', summary: 'Error', detail: msg, life: 4000 })
  } finally {
    savingExam.value = false
  }
}

const openMarksDialog = async (exam) => {
  selectedExamForMarks.value = exam
  loadingStudents.value = true
  marksDialogVisible.value = true
  try {
    const response = await axios.get(`/exams/${exam.id}/students`)
    examStudents.value = (response.data?.data ?? response.data ?? []).map(s => ({
      ...s,
      marks: s.pivot?.obtained_mark ?? s.pivot?.marks ?? null
    }))
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load students.', life: 4000 })
    examStudents.value = []
  } finally {
    loadingStudents.value = false
  }
}

const saveMarks = async () => {
  savingMarks.value = true
  try {
    const marks = examStudents.value
      .filter(s => s.marks !== null && s.marks !== undefined)
      .map(s => ({ student_id: s.id, marks: s.marks }))

    if (!marks.length) {
      toast.add({ severity: 'warn', summary: 'No marks', detail: 'Enter marks for at least one student.', life: 3000 })
      savingMarks.value = false
      return
    }

    await axios.post(`/exams/${selectedExamForMarks.value.id}/marks`, {
      exam_id: selectedExamForMarks.value.id,
      marks
    })
    toast.add({ severity: 'success', summary: 'Success', detail: 'Marks saved.', life: 3000 })
    marksDialogVisible.value = false
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save marks.', life: 4000 })
  } finally {
    savingMarks.value = false
  }
}

const confirmDelete = (exam) => {
  confirm.require({
    message: `Delete exam "${exam.title}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => doDelete(exam)
  })
}

const doDelete = async (exam) => {
  try {
    await axios.delete(`/exams/${exam.id}`)
    toast.add({ severity: 'success', summary: 'Deleted', detail: 'Exam deleted.', life: 3000 })
    loadData()
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete exam.', life: 4000 })
  }
}

onMounted(() => {
  loadData()
})
</script>