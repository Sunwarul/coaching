<template>
  <div class="login-card bg-white p-12 rounded-2xl shadow-2xl w-full max-w-md">
    <div class="login-header text-center mb-8">
      <i class="pi pi-book text-5xl text-indigo-500 mb-4"></i>
      <h1 class="text-2xl font-bold text-slate-800 mb-2">Coaching MIS</h1>
      <p class="text-slate-500">Sign in to your account</p>
    </div>
    <form @submit.prevent="handleLogin" class="login-form flex flex-col gap-5">
      <div class="field flex flex-col gap-2">
        <label for="email" class="font-medium text-slate-700 text-sm">Email</label>
        <InputText 
          id="email" 
          v-model="email" 
          type="email" 
          placeholder="Enter your email"
          class="w-full p-3 rounded-lg"
          required 
        />
      </div>
      <div class="field flex flex-col gap-2">
        <label for="password" class="font-medium text-slate-700 text-sm">Password</label>
        <Password 
          id="password" 
          v-model="password" 
          placeholder="Enter your password"
          :feedback="false" 
          toggleMask
          class="w-full"
          required
          inputClass="w-full p-3 rounded-lg"
        />
      </div>
      <div v-if="error" class="error-message flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
        <i class="pi pi-exclamation-circle"></i>
        {{ error }}
      </div>
      <Button 
        type="submit" 
        label="Sign In" 
        :loading="loading"
        class="w-full p-3 font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 border-none hover:from-indigo-600 hover:to-purple-700 mt-2"
        size="large"
      />
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'

const emit = defineEmits(['login'])

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await axios.post('/auth/login', {
      email: email.value,
      password: password.value
    })

    emit('login', response.data.token)
  } catch (err) {
    error.value = err.response?.data?.message || err.response?.data?.error || 'Invalid credentials. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style>
.p-password-input {
  width: 100%;
}
</style>