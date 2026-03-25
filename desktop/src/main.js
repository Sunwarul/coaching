import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '../App.vue'
import router from './router'
import axios from 'axios'

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

axios.defaults.baseURL = apiUrl
axios.defaults.headers.common['Accept'] = 'application/json'

const token = localStorage.getItem('token')
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')