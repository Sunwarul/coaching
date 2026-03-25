<template>
  <div class="page">
    <h1>System Settings</h1>

    <div class="settings-grid">
      <div class="settings-section">
        <h2>Institute Information</h2>
        <form @submit.prevent="saveInstitute">
          <div class="form-group">
            <label>Institute Name</label>
            <input v-model="settings.institute_name" type="text" />
          </div>
          <div class="form-group">
            <label>Address</label>
            <textarea v-model="settings.institute_address"></textarea>
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input v-model="settings.institute_phone" type="text" />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input v-model="settings.institute_email" type="email" />
          </div>
          <button type="submit" class="btn-primary">Save</button>
        </form>
      </div>

      <div class="settings-section">
        <h2>Academic Settings</h2>
        <form @submit.prevent="saveAcademic">
          <div class="form-group">
            <label>Current Year</label>
            <input v-model="settings.current_year" type="number" />
          </div>
          <div class="form-group">
            <label>Default Monthly Fee</label>
            <input v-model="settings.default_fee" type="number" />
          </div>
          <div class="form-group">
            <label>Admission Fee</label>
            <input v-model="settings.admission_fee" type="number" />
          </div>
          <div class="form-group">
            <label>Default Seat Limit</label>
            <input v-model="settings.default_seat_limit" type="number" />
          </div>
          <button type="submit" class="btn-primary">Save</button>
        </form>
      </div>

      <div class="settings-section">
        <h2>Payment Settings</h2>
        <form @submit.prevent="savePayment">
          <div class="form-group">
            <label>Currency Symbol</label>
            <input v-model="settings.currency_symbol" type="text" />
          </div>
          <div class="form-group">
            <label>Default Payment Method</label>
            <select v-model="settings.default_payment_method">
              <option value="cash">Cash</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div class="form-group checkbox">
            <input v-model="settings.sms_notification" type="checkbox" id="sms" />
            <label for="sms">Enable SMS Notifications</label>
          </div>
          <button type="submit" class="btn-primary">Save</button>
        </form>
      </div>

      <div class="settings-section">
        <h2>Attendance Settings</h2>
        <form @submit.prevent="saveAttendance">
          <div class="form-group checkbox">
            <input v-model="settings.auto_absent" type="checkbox" id="auto_absent" />
            <label for="auto_absent">Mark Absent After Class Time</label>
          </div>
          <div class="form-group">
            <label>Grace Time (minutes)</label>
            <input v-model="settings.grace_time" type="number" />
          </div>
          <div class="form-group checkbox">
            <input v-model="settings.attendance_sms" type="checkbox" id="att_sms" />
            <label for="att_sms">Send SMS to Parents for Absent</label>
          </div>
          <button type="submit" class="btn-primary">Save</button>
        </form>
      </div>
    </div>

    <div class="backup-section">
      <h2>Data Management</h2>
      <div class="backup-actions">
        <button class="btn-secondary" @click="exportData">Export All Data</button>
        <button class="btn-secondary" @click="generateBackup">Generate Backup</button>
      </div>
    </div>

    <div class="about-section">
      <h2>About</h2>
      <p>Coaching Center Management System</p>
      <p>Version 1.0.0</p>
      <p>Developed for Dhaka, Bangladesh Coaching Centers</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const settings = ref({
  institute_name: 'ABC Coaching Center',
  institute_address: ' Dhaka, Bangladesh',
  institute_phone: '',
  institute_email: '',
  current_year: new Date().getFullYear(),
  default_fee: 2000,
  admission_fee: 500,
  default_seat_limit: 30,
  currency_symbol: '৳',
  default_payment_method: 'cash',
  sms_notification: false,
  auto_absent: false,
  grace_time: 15,
  attendance_sms: false
})

const fetchSettings = async () => {
  try {
    const response = await axios.get('/settings')
    if (response.data) {
      settings.value = { ...settings.value, ...response.data }
    }
  } catch (error) {
    console.error('Failed to load settings:', error)
  }
}

const saveInstitute = async () => {
  try {
    await axios.post('/settings', {
      section: 'institute',
      ...{
        institute_name: settings.value.institute_name,
        institute_address: settings.value.institute_address,
        institute_phone: settings.value.institute_phone,
        institute_email: settings.value.institute_email
      }
    })
    alert('Institute settings saved!')
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

const saveAcademic = async () => {
  try {
    await axios.post('/settings', {
      section: 'academic',
      ...{
        current_year: settings.value.current_year,
        default_fee: settings.value.default_fee,
        admission_fee: settings.value.admission_fee,
        default_seat_limit: settings.value.default_seat_limit
      }
    })
    alert('Academic settings saved!')
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

const savePayment = async () => {
  try {
    await axios.post('/settings', {
      section: 'payment',
      ...{
        currency_symbol: settings.value.currency_symbol,
        default_payment_method: settings.value.default_payment_method,
        sms_notification: settings.value.sms_notification
      }
    })
    alert('Payment settings saved!')
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

const saveAttendance = async () => {
  try {
    await axios.post('/settings', {
      section: 'attendance',
      ...{
        auto_absent: settings.value.auto_absent,
        grace_time: settings.value.grace_time,
        attendance_sms: settings.value.attendance_sms
      }
    })
    alert('Attendance settings saved!')
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

const exportData = async () => {
  try {
    const response = await axios.get('/export')
    const blob = new Blob([JSON.stringify(response.data)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coaching_export_${new Date().toISOString().split('T')[0]}.json`
    a.click()
  } catch (error) {
    console.error('Failed to export data:', error)
    alert('Export feature requires backend implementation')
  }
}

const generateBackup = () => {
  alert('Backup feature coming soon!')
}

onMounted(fetchSettings)
</script>

<style scoped>
h1 {
  color: #1f2937;
  font-size: 24px;
  margin-bottom: 30px;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.settings-section {
  background: white;
  padding: 25px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.settings-section h2 {
  color: #1f2937;
  font-size: 18px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  color: #374151;
  font-weight: 500;
  font-size: 14px;
  margin-bottom: 5px;
}

.form-group input, .form-group select, .form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}

.form-group textarea {
  min-height: 80px;
}

.form-group.checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-group.checkbox label {
  margin-bottom: 0;
}

.form-group.checkbox input {
  width: auto;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary:hover { background: #2563eb; }

.btn-secondary {
  background: #6b7280;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.btn-secondary:hover { background: #4b5563; }

.backup-section, .about-section {
  background: white;
  padding: 25px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.backup-section h2, .about-section h2 {
  color: #1f2937;
  font-size: 18px;
  margin-bottom: 20px;
}

.backup-actions {
  display: flex;
  gap: 15px;
}

.about-section p {
  color: #6b7280;
  margin-bottom: 5px;
}
</style>