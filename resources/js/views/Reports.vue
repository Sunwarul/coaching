<template>
  <div class="reports-page max-w-7xl mx-auto">
    <div class="page-header mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Reports</h1>
        <p class="text-slate-500">Generate and view reports</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('students')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-indigo-500 to-purple-600">
            <i class="pi pi-users"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Student Report</h3>
          <p class="text-slate-500 text-sm">View all student details and enrollment history</p>
        </template>
      </Card>

      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('payments')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-cyan-400 to-teal-400">
            <i class="pi pi-credit-card"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Payment Report</h3>
          <p class="text-slate-500 text-sm">View payment history and collections</p>
        </template>
      </Card>

      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('expenses')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-rose-400 to-amber-400">
            <i class="pi pi-wallet"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Expense Report</h3>
          <p class="text-slate-500 text-sm">View expense details and categories</p>
        </template>
      </Card>

      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('attendance')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-emerald-400 to-teal-400">
            <i class="pi pi-clock"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Attendance Report</h3>
          <p class="text-slate-500 text-sm">View student attendance records</p>
        </template>
      </Card>

      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('exams')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-pink-500 to-rose-500">
            <i class="pi pi-file-edit"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Exam Report</h3>
          <p class="text-slate-500 text-sm">View exam results and marks</p>
        </template>
      </Card>

      <Card class="report-card cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg" @click="generateReport('financial')">
        <template #content>
          <div class="report-icon w-15 h-15 rounded-xl flex items-center justify-center text-white text-2xl mb-4 bg-gradient-to-br from-teal-200 to-cyan-200">
            <i class="pi pi-chart-line"></i>
          </div>
          <h3 class="text-slate-800 mb-2 font-semibold">Financial Report</h3>
          <p class="text-slate-500 text-sm">View income, expenses, and profit</p>
        </template>
      </Card>
    </div>

    <Dialog v-model:visible="reportDialogVisible" :header="reportTitle" modal style="width: 90%">
      <div class="report-filters flex justify-between items-end pb-4 mb-6 border-b border-slate-200">
        <div class="field">
          <label class="block font-medium text-slate-700 text-sm mb-2">Date Range</label>
          <div class="date-range flex items-center gap-2">
            <DatePicker v-model="dateRange[0]" placeholder="Start Date" dateFormat="yy-mm-dd" showIcon />
            <span class="text-slate-500 self-center">to</span>
            <DatePicker v-model="dateRange[1]" placeholder="End Date" dateFormat="yy-mm-dd" showIcon />
          </div>
        </div>
        <div class="flex gap-2">
          <Button label="Export" icon="pi pi-download" severity="secondary" text @click="exportReport" :disabled="!reportData.length" />
          <Button label="Generate" icon="pi pi-refresh" @click="loadReportData" :loading="loadingReport" />
        </div>
      </div>

      <div v-if="loadingReport" class="text-center py-12">
        <i class="pi pi-spin pi-spinner text-3xl text-slate-400"></i>
      </div>
      <div v-else-if="reportData.length" class="report-content mt-4">
        <DataTable :value="reportData" stripedRows paginator :rows="20">
          <Column v-for="col in reportColumns" :key="col.field" :field="col.field" :header="col.header" sortable></Column>
        </DataTable>
      </div>
      <div v-else class="empty-state text-center py-12 text-slate-400">
        <i class="pi pi-file text-5xl mb-4"></i>
        <p>No data available for the selected criteria</p>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import DatePicker from 'primevue/datepicker'

const toast = useToast()

const reportType = ref('')
const reportDialogVisible = ref(false)
const reportData = ref([])
const loadingReport = ref(false)
const dateRange = ref([new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()])

const reportTitle = computed(() => {
  const titles = {
    students: 'Student Report',
    payments: 'Payment Report',
    expenses: 'Expense Report',
    attendance: 'Attendance Report',
    exams: 'Exam Report',
    financial: 'Financial Report'
  }
  return titles[reportType.value] || 'Report'
})

const reportColumns = computed(() => {
  const columns = {
    students: [
      { field: 'name', header: 'Name' },
      { field: 'phone', header: 'Phone' },
      { field: 'email', header: 'Email' },
      { field: 'student_id', header: 'Student ID' },
      { field: 'status', header: 'Status' },
      { field: 'created_at', header: 'Join Date' }
    ],
    payments: [
      { field: 'student.name', header: 'Student' },
      { field: 'paid_amount', header: 'Amount' },
      { field: 'payment_date', header: 'Date' },
      { field: 'payment_method', header: 'Method' },
      { field: 'status', header: 'Status' }
    ],
    expenses: [
      { field: 'expense_date', header: 'Date' },
      { field: 'description', header: 'Description' },
      { field: 'amount', header: 'Amount' },
      { field: 'payment_method', header: 'Method' }
    ],
    attendance: [
      { field: 'student.name', header: 'Student' },
      { field: 'batch.name', header: 'Batch' },
      { field: 'date', header: 'Date' },
      { field: 'status', header: 'Status' }
    ],
    exams: [
      { field: 'student.name', header: 'Student' },
      { field: 'obtained_mark', header: 'Marks' },
      { field: 'grade', header: 'Grade' },
      { field: 'gpa', header: 'GPA' }
    ],
    financial: [
      { field: 'month', header: 'Month' },
      { field: 'income', header: 'Income' },
      { field: 'expense', header: 'Expense' },
      { field: 'profit', header: 'Profit' }
    ]
  }
  return columns[reportType.value] || []
})

const generateReport = (type) => {
  reportType.value = type
  reportData.value = []
  reportDialogVisible.value = true
  loadReportData()
}

const formatDateParam = (date) => {
  if (!date) return ''
  return new Date(date).toISOString().split('T')[0]
}

const loadReportData = async () => {
  loadingReport.value = true
  try {
    const params = {
      start_date: formatDateParam(dateRange.value[0]),
      end_date: formatDateParam(dateRange.value[1])
    }
    let data = []

    switch (reportType.value) {
      case 'students':
        data = (await axios.get('/students', { params })).data?.data || []
        break
      case 'payments':
        data = (await axios.get('/payments', { params })).data?.data || []
        break
      case 'expenses': {
        const resp = (await axios.get('/expenses', { params })).data?.data || []
        data = resp.map(e => ({ ...e, expense_date: e.expense_date || e.date }))
        break
      }
      case 'attendance':
        data = (await axios.get('/attendance', { params })).data?.data || []
        break
      case 'exams':
        data = (await axios.get('/marks', { params })).data?.data || []
        break
      case 'financial':
        data = (await axios.get('/dashboard')).data.monthly_data || []
        break
    }

    reportData.value = data
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load report.', life: 4000 })
    reportData.value = []
  } finally {
    loadingReport.value = false
  }
}

const exportReport = () => {
  if (!reportData.value.length) return
  const csvHeader = reportColumns.value.map(c => c.header).join(',')
  const csvRows = reportData.value.map(row => {
    return reportColumns.value.map(col => {
      const val = col.field.split('.').reduce((obj, key) => obj?.[key], row)
      return `"${val ?? ''}"`
    }).join(',')
  })
  const csv = [csvHeader, ...csvRows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${reportType.value}_report.csv`
  a.click()
  URL.revokeObjectURL(url)
  toast.add({ severity: 'success', summary: 'Exported', detail: 'Report exported as CSV.', life: 3000 })
}

onMounted(() => {
})
</script>