<template>
  <div class="settings-page max-w-7xl mx-auto">
    <div class="page-header mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Settings</h1>
        <p class="text-slate-500">Configure application settings</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card class="settings-card">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-building text-indigo-500"></i>
            Institute Information
          </div>
        </template>
        <template #content>
          <form @submit.prevent="saveSettings" class="settings-form flex flex-col gap-4">
            <div class="field flex flex-col gap-2">
              <label for="institute_name" class="font-medium text-slate-700 text-sm">Institute Name</label>
              <InputText id="institute_name" v-model="settings.institute_name" class="w-full" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="institute_address" class="font-medium text-slate-700 text-sm">Address</label>
              <Textarea id="institute_address" v-model="settings.institute_address" rows="2" class="w-full" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="institute_phone" class="font-medium text-slate-700 text-sm">Phone</label>
              <InputText id="institute_phone" v-model="settings.institute_phone" class="w-full" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="institute_email" class="font-medium text-slate-700 text-sm">Email</label>
              <InputText id="institute_email" v-model="settings.institute_email" type="email" class="w-full" />
            </div>
            <Button label="Save Settings" type="submit" :loading="saving" :disabled="saving" />
          </form>
        </template>
      </Card>

      <Card class="settings-card">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-calendar text-indigo-500"></i>
            Academic Settings
          </div>
        </template>
        <template #content>
          <form @submit.prevent="saveAcademicSettings" class="settings-form flex flex-col gap-4">
            <div class="field flex flex-col gap-2">
              <label for="current_session" class="font-medium text-slate-700 text-sm">Current Session</label>
              <InputText id="current_session" v-model="academicSettings.current_session" class="w-full" placeholder="e.g., 2025-2026" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="current_semester" class="font-medium text-slate-700 text-sm">Current Semester/Term</label>
              <InputText id="current_semester" v-model="academicSettings.current_semester" class="w-full" placeholder="e.g., Spring 2026" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="class_start_time" class="font-medium text-slate-700 text-sm">Class Start Time</label>
              <DatePicker v-model="academicSettings.class_start_time" timeOnly hourFormat="24" class="w-full" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="class_end_time" class="font-medium text-slate-700 text-sm">Class End Time</label>
              <DatePicker v-model="academicSettings.class_end_time" timeOnly hourFormat="24" class="w-full" />
            </div>
            <Button label="Save Academic Settings" type="submit" :loading="savingAcademic" :disabled="savingAcademic" />
          </form>
        </template>
      </Card>

      <Card class="settings-card">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-dollar text-indigo-500"></i>
            Payment Settings
          </div>
        </template>
        <template #content>
          <form @submit.prevent="savePaymentSettings" class="settings-form flex flex-col gap-4">
            <div class="field flex flex-col gap-2">
              <label for="currency" class="font-medium text-slate-700 text-sm">Currency Symbol</label>
              <InputText id="currency" v-model="paymentSettings.currency" class="w-full" placeholder="৳" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="late_fee" class="font-medium text-slate-700 text-sm">Late Fee (per day)</label>
              <InputNumber v-model="paymentSettings.late_fee" class="w-full" :min="0" />
            </div>
            <div class="field flex flex-col gap-2">
              <label for="discount_percentage" class="font-medium text-slate-700 text-sm">Default Discount (%)</label>
              <InputNumber v-model="paymentSettings.discount_percentage" class="w-full" :min="0" :max="100" suffix="%" />
            </div>
            <Button label="Save Payment Settings" type="submit" :loading="savingPayment" :disabled="savingPayment" />
          </form>
        </template>
      </Card>

      <Card class="settings-card">
        <template #title>
          <div class="card-title flex items-center gap-2 text-base">
            <i class="pi pi-bell text-indigo-500"></i>
            Notification Settings
          </div>
        </template>
        <template #content>
          <form @submit.prevent="saveNotificationSettings" class="settings-form flex flex-col gap-4">
            <div class="field-checkbox flex items-center gap-2">
              <Checkbox v-model="notificationSettings.sms_enabled" :binary="true" inputId="sms_enabled" />
              <label for="sms_enabled" class="font-medium text-slate-700 text-sm cursor-pointer">Enable SMS Notifications</label>
            </div>
            <div class="field-checkbox flex items-center gap-2">
              <Checkbox v-model="notificationSettings.email_enabled" :binary="true" inputId="email_enabled" />
              <label for="email_enabled" class="font-medium text-slate-700 text-sm cursor-pointer">Enable Email Notifications</label>
            </div>
            <div class="field-checkbox flex items-center gap-2">
              <Checkbox v-model="notificationSettings.payment_reminder" :binary="true" inputId="payment_reminder" />
              <label for="payment_reminder" class="font-medium text-slate-700 text-sm cursor-pointer">Send Payment Reminders</label>
            </div>
            <div class="field flex flex-col gap-2">
              <label for="reminder_days" class="font-medium text-slate-700 text-sm">Reminder Days Before Due</label>
              <InputNumber v-model="notificationSettings.reminder_days" class="w-full" :min="1" :max="30" />
            </div>
            <Button label="Save Notification Settings" type="submit" :loading="savingNotification" :disabled="savingNotification" />
          </form>
        </template>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import DatePicker from 'primevue/datepicker'
import Checkbox from 'primevue/checkbox'

const toast = useToast()

const saving = ref(false)
const savingAcademic = ref(false)
const savingPayment = ref(false)
const savingNotification = ref(false)

const settings = ref({
  institute_name: '',
  institute_address: '',
  institute_phone: '',
  institute_email: ''
})

const academicSettings = ref({
  current_session: '',
  current_semester: '',
  class_start_time: null,
  class_end_time: null
})

const paymentSettings = ref({
  currency: '৳',
  late_fee: 0,
  discount_percentage: 0
})

const notificationSettings = ref({
  sms_enabled: false,
  email_enabled: false,
  payment_reminder: true,
  reminder_days: 3
})

const loadSettings = async () => {
  try {
    const response = await axios.get('/settings')
    const data = response.data || {}
    settings.value = {
      institute_name: data.institute_name || '',
      institute_address: data.institute_address || '',
      institute_phone: data.institute_phone || '',
      institute_email: data.institute_email || ''
    }
    academicSettings.value = {
      current_session: data.current_session || '',
      current_semester: data.current_semester || '',
      class_start_time: data.class_start_time ? new Date(`1970-01-01T${data.class_start_time}`) : null,
      class_end_time: data.class_end_time ? new Date(`1970-01-01T${data.class_end_time}`) : null
    }
    paymentSettings.value = {
      currency: data.currency || '৳',
      late_fee: data.late_fee ? Number(data.late_fee) : 0,
      discount_percentage: data.discount_percentage ? Number(data.discount_percentage) : 0
    }
    notificationSettings.value = {
      sms_enabled: Boolean(data.sms_enabled),
      email_enabled: Boolean(data.email_enabled),
      payment_reminder: Boolean(data.payment_reminder),
      reminder_days: data.reminder_days ? Number(data.reminder_days) : 3
    }
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load settings.', life: 4000 })
  }
}

const saveSettings = async () => {
  saving.value = true
  try {
    await axios.post('/settings', { ...settings.value, section: 'institute' })
    toast.add({ severity: 'success', summary: 'Saved', detail: 'Institute settings saved successfully.', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save settings.', life: 4000 })
  } finally {
    saving.value = false
  }
}

const saveAcademicSettings = async () => {
  savingAcademic.value = true
  try {
    await axios.post('/settings', {
      ...academicSettings.value,
      class_start_time: academicSettings.value.class_start_time instanceof Date
        ? academicSettings.value.class_start_time.toTimeString().slice(0, 5) : academicSettings.value.class_start_time,
      class_end_time: academicSettings.value.class_end_time instanceof Date
        ? academicSettings.value.class_end_time.toTimeString().slice(0, 5) : academicSettings.value.class_end_time,
      section: 'academic'
    })
    toast.add({ severity: 'success', summary: 'Saved', detail: 'Academic settings saved successfully.', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save academic settings.', life: 4000 })
  } finally {
    savingAcademic.value = false
  }
}

const savePaymentSettings = async () => {
  savingPayment.value = true
  try {
    await axios.post('/settings', { ...paymentSettings.value, section: 'payment' })
    toast.add({ severity: 'success', summary: 'Saved', detail: 'Payment settings saved successfully.', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save payment settings.', life: 4000 })
  } finally {
    savingPayment.value = false
  }
}

const saveNotificationSettings = async () => {
  savingNotification.value = true
  try {
    await axios.post('/settings', { ...notificationSettings.value, section: 'notification' })
    toast.add({ severity: 'success', summary: 'Saved', detail: 'Notification settings saved.', life: 3000 })
  } catch (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save notification settings.', life: 4000 })
  } finally {
    savingNotification.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>