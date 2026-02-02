// src/store/auth.js
import { defineStore } from 'pinia'
import * as authService from '@/services/authService'
import { getMyClientProfile } from '@/services/clientService' // SE AÑADE ESTA IMPORTACIÓN
import router from '@/router'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: { id: null, username: null, role: null },
    clientId: localStorage.getItem('clientId') || null,
    loading: false,
    error: '',
    successMessage: ''
  }),

  getters: {
    isCollaborator: (state) => state.user.role === 'ROLE_COLABORADOR',
    isContador: (state) => state.user.role === 'ROLE_CONTADOR',
    isAdmin: (state) => state.user.role === 'ROLE_ADMIN',
    isAuth: (state) => !!state.token
  },

  actions: {
    async login(email, password) {
      this.loading = true
      this.error = ''
      this.successMessage = ''

      try {
        const res = await authService.login(email, password)
        this.token = res.data.token
        localStorage.setItem('token', this.token)
        console.log("Token " + this.token)
        const payload = parseJwt(this.token)
        console.log("DESDE LOGIN", payload);

        this.user = { id: payload.userId, username: payload.username, role: payload.roles[0].authority }

        // --- INICIO DE LA CORRECCIÓN ---
        // Si el usuario es un cliente, obtenemos su clientId inmediatamente después del login.
        if (this.user.role === 'ROLE_CLIENTE') {
          try {
            // Esta llamada al servicio obtiene el perfil del cliente usando el JWT.
            const clientDTO = await getMyClientProfile();
            // Si tiene éxito, guardamos el clientId en el estado de Pinia y en localStorage.
            this.clientId = clientDTO.id;
            localStorage.setItem('clientId', this.clientId);
          } catch (clientError) {
            // Un error 404 significa que el usuario está autenticado pero aún no ha completado su perfil de cliente.
            // Este es un caso esperado, no un error crítico. HomeView se encargará de mostrar el formulario de registro.
            if (clientError.response?.status === 404) {
              console.warn('El usuario cliente aún no tiene un perfil. Se mostrará el formulario de registro.');
              // Nos aseguramos de que el clientId se limpie del estado y del almacenamiento.
              this.clientId = null;
              localStorage.removeItem('clientId');
            } else {
              // Manejamos otros posibles errores (ej. problemas del servidor) al obtener el perfil.
              // Registramos el error pero permitimos que el usuario continúe a la página de inicio.
              console.error('Ocurrió un error al obtener el perfil del cliente después del login:', clientError);
            }
          }
        }
        // --- FIN DE LA CORRECCIÓN ---

        await router.push({ name: 'home' })
      } catch (err) {
        if (err.response?.status === 401) {
          this.error = 'Credenciales incorrectas. Verifica tu email y contraseña.'
        } else if (err.response?.status === 500) {
          this.error = 'Error del servidor. Intenta más tarde.'
        } else if (err.response?.data?.message) {
          this.error = err.response.data.message
        } else {
          this.error = 'Error al iniciar sesión. Verifica tu conexión.'
        }
        throw err
      } finally {
        this.loading = false
      }
    },

    async register(firstname, lastname, email, password) {
      this.loading = true
      this.error = ''
      this.successMessage = ''

      try {
        const res = await authService.register(firstname, lastname, email, password)
        this.successMessage = '¡Cuenta creada exitosamente!'

        if (res.data.token) {
          this.token = res.data.token
          localStorage.setItem('token', this.token)

          const payload = parseJwt(this.token)
          this.user = { id: payload.userId, username: payload.username }

          await router.push({ name: 'home' })
        } else {
          await router.push({ name: 'login' })
        }
      } catch (err) {
        if (err.response?.status === 409) {
          this.error = 'Este email ya está registrado. Intenta con otro email.'
        } else if (err.response?.status === 422) {
          this.error = 'Datos inválidos. Verifica la información ingresada.'
        } else if (err.response?.status === 500) {
          this.error = 'Error del servidor. Intenta más tarde.'
        } else if (err.response?.data?.message) {
          this.error = err.response.data.message
        } else {
          this.error = 'Error al crear cuenta. Verifica tu conexión.'
        }
        this.successMessage = ''
        throw err
      } finally {
        this.loading = false
      }
    },
    
    async loginWithGoogle(googleToken) {
      this.loading = true
      this.error = ''
      this.successMessage = ''

      try {
        // 1. Enviar token de Google al backend
        const res = await authService.loginWithGoogle(googleToken)
        
        // 2. Guardar JWT del backend
        this.token = res.data.token
        localStorage.setItem('token', this.token)
        
        // 3. Decodificar usuario
        const payload = parseJwt(this.token)
        this.user = { 
          id: payload.userId, 
          username: payload.username, 
          role: payload.roles[0].authority 
        }

        // 4. Lógica específica para Clientes (obtener clientId)
        if (this.user.role === 'ROLE_CLIENTE') {
          try {
            const clientDTO = await getMyClientProfile()
            this.clientId = clientDTO.id
            localStorage.setItem('clientId', this.clientId)
          } catch (clientError) {
            if (clientError.response?.status === 404) {
              console.warn('Usuario cliente sin perfil. Se mostrará formulario de registro.')
              this.clientId = null
              localStorage.removeItem('clientId')
            }
          }
        }

        // 5. Redirigir
        await router.push({ name: 'home' })

      } catch (err) {
        console.error('Error en Google Login:', err)
        this.error = err.response?.data?.message || 'Error al iniciar sesión con Google.'
        throw err
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.token = ''
      this.user = { id: null, username: null }
      this.clientId = null
      this.error = ''
      this.successMessage = ''

      localStorage.removeItem('token')
      localStorage.removeItem('clientId')

      router.push({ name: 'login' })
    },

    clearMessages() {
      this.error = ''
      this.successMessage = ''
    },

    initializeAuth() {
      const token = localStorage.getItem('token')
      if (token) {
        this.token = token
        const payload = parseJwt(token)
        this.user = { id: payload.userId, username: payload.username, role: payload.roles[0].authority  }
      }
      const storedClientId = localStorage.getItem('clientId')
      if (storedClientId) {
        this.clientId = storedClientId
      }
    }
  }
})

// Función para decodificar el payload del JWT sin dependencia externa
function parseJwt(token) {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  )
  return JSON.parse(jsonPayload)
}
