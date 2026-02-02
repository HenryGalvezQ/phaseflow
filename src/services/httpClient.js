// src/services/httpClient.js
import axios from 'axios'
import { useAuthStore } from '@/store/auth'

// Base URL de tu backend (puedes tomarla de VITE_API_URL como ya haces en authService)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// Creamos una instancia de Axios
const httpClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Interceptor de petición: antes de enviar cada request
httpClient.interceptors.request.use(
    (config) => {
        const authStore = useAuthStore()
        const token = authStore.token

        if (token) {
            // Inyectamos el encabezado Authorization con el Bearer token
            console.log(token)
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// (Opcional) Interceptor de respuesta para detectar 401 y redirigir al login
httpClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Si el backend responde 401 (token inválido/expirado), forzamos logout
            const authStore = useAuthStore()
            authStore.logout()
        }
        return Promise.reject(error)
    }
)

export default httpClient
