// src/main.js
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import vue3GoogleLogin from 'vue3-google-login'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './store/auth'


const app = createApp(App)

app.use(createPinia())
app.use(router)

app.use(vue3GoogleLogin, {
  clientId: '949930365942-4cn0j3hh1s4hiao851dmfsktk59ah6hu.apps.googleusercontent.com'
})

const authStore = useAuthStore()
authStore.initializeAuth()
app.mount('#app')
