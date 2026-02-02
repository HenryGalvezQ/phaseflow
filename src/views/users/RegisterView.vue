<!-- // src/views/users/RegisterView.vue: -->

<template>
  <!-- Container principal -->
  <div class="container-principal">

    <!-- Contenedor principal centrado - RESPONSIVE -->
    <div class="contenedor-principal">

      <!-- Sección izquierda - Formulario -->
      <div class="seccion-izquierda">

        <!-- Título y subtítulo del formulario -->
        <div class="titulo-subtitulo">
          <h1 class="titulo">Crea tu cuenta de SIGEPRO</h1>
          <p class="subtitulo">Sistema de Gestión de Proyectos de Investigación</p>
        </div>

        <!-- NUEVA: Notificación de éxito -->
        <div v-if="showSuccessMessage" class="notificacion-exito">
          <svg class="icono-exito" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="mensaje-exito">¡Cuenta creada exitosamente! Redirigiendo...</span>
        </div>

        <!-- Formulario de registro -->
        <form @submit.prevent="onRegister" novalidate class="formulario-registro">

          <!-- Fila superior - Nombres y Apellidos - RESPONSIVE -->
          <div class="fila-superior">

            <!-- Campo de nombres -->
            <div>
              <label for="firstname" class="label-campo">Nombres:</label>
              <input
                id="firstname"
                type="text"
                v-model="firstname"
                required
                placeholder="Ingresa tus nombres"
                class="input-campo"
              />
              <p v-if="errors.firstname" class="error-text">{{ errors.firstname }}</p>
            </div>

            <!-- Campo de apellidos -->
            <div>
              <label for="lastname" class="label-campo">Apellidos:</label>
              <input
                id="lastname"
                type="text"
                v-model="lastname"
                required
                placeholder="Ingresa tus apellidos"
                class="input-campo"
              />
              <p v-if="errors.lastname" class="error-text">{{ errors.lastname }}</p>
            </div>
          </div>

          <!-- Fila media - Email y Contraseña - RESPONSIVE -->
          <div class="fila-media">

            <!-- Campo de correo electrónico -->
            <div>
              <label for="email" class="label-campo">Correo electrónico:</label>
              <input
                id="email"
                type="email"
                v-model="email"
                required
                placeholder="Ingresa tu correo electrónico"
                class="input-campo"
              />
              <p v-if="errors.email" class="error-text">{{ errors.email }}</p>
            </div>

            <!-- Campo de contraseña con opción de mostrar/ocultar -->
            <div>
              <label for="password" class="label-campo">Crea tu contraseña:</label>
              <div class="relative">
                <input
                  id="password"
                  :type="showPassword ? 'text' : 'password'"
                  v-model="password"
                  required
                  placeholder="Ingresa tu contraseña"
                  class="input-campo"
                />
                <button
                  type="button"
                  @click="togglePasswordVisibility"
                  class="btn-mostrar-ocultar"
                  tabindex="-1"
                >
                  <svg v-if="!showPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                </button>
              </div>
              <p v-if="errors.password" class="error-text">{{ errors.password }}</p>
            </div>
          </div>

          <!-- Campo de confirmar contraseña -->
          <div>
            <label for="confirm" class="label-campo">Confirmar contraseña:</label>
            <div class="relative">
              <input
                id="confirm"
                :type="showConfirmPassword ? 'text' : 'password'"
                v-model="confirm"
                required
                placeholder="Vuelve a ingresar tu contraseña"
                class="input-campo"
              />
              <button
                type="button"
                @click="toggleConfirmPasswordVisibility"
                class="btn-mostrar-ocultar"
                tabindex="-1"
              >
                <svg v-if="!showConfirmPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              </button>
            </div>
            <p v-if="errors.confirm" class="error-text">{{ errors.confirm }}</p>
          </div>

          <!-- Botones de acción -->
          <div class="btn-group">
            <button
              type="submit"
              :disabled="loading"
              class="btn-submit"
            >
              {{ loading ? 'Creando...' : 'Crear Cuenta' }}
            </button>

            <button
              type="button"
              @click="goToLogin"
              class="btn-register"
            >
              Cancelar
            </button>
          </div>

          <p v-if="error" class="error-general">{{ error }}</p>
        </form>
      </div>

      <!-- Sección derecha - Logo y texto -->
      <div class="seccion-derecha">
        <div class="logo-container">
          <img src="/src/assets/images/logo_completo.png" alt="Logo SIGEPRO" class="logo" />
        </div>
        <!-- <h2 class="texto-innovaciencia">Innovaciencia Perú</h2> -->
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'
import { useNotificationStore } from '@/store/notifications'

const router = useRouter()
const auth = useAuthStore()

// Estados reactivos para el formulario
const firstname = ref('')
const lastname = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const errors = ref({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
  confirm: ''
})

// NUEVOS: Estados para mostrar/ocultar contraseñas
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// NUEVO: Estado para mostrar mensaje de éxito
const showSuccessMessage = ref(false)

// Estados computados del store
const loading = computed(() => auth.loading)
const error = computed(() => auth.error)

// NUEVAS: Funciones para alternar visibilidad de contraseñas
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPasswordVisibility = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}

// Función de validación del formulario
const validate = () => {
  errors.value = {
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    confirm: ''
  }
  let valid = true

  // Validación de nombres
  if (!firstname.value) {
    errors.value.firstname = 'El nombre es obligatorio.'
    valid = false
  } else if (firstname.value.length < 3 || firstname.value.length > 255) {
    errors.value.firstname = 'El nombre debe tener entre 3 y 255 caracteres.'
    valid = false
  }

  // Validación de apellidos
  if (!lastname.value) {
    errors.value.lastname = 'El apellido es obligatorio.'
    valid = false
  } else if (lastname.value.length < 3 || lastname.value.length > 255) {
    errors.value.lastname = 'El apellido debe tener entre 3 y 255 caracteres.'
    valid = false
  }

  // Validación de email
  if (!email.value) {
    errors.value.email = 'El email es obligatorio.'
    valid = false
  } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
    errors.value.email = 'Formato de email inválido.'
    valid = false
  }

  // Validación de contraseña con regex más estricto
  const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,255}$/
  if (!password.value) {
    errors.value.password = 'El password es obligatorio.'
    valid = false
  } else if (!pwdRegex.test(password.value)) {
    errors.value.password = 'La contraseña debe tener entre 8 y 255 caracteres, incluyendo mayúscula, minúscula y número.'
    valid = false
  }

  // Validación de confirmación de contraseña
  if (confirm.value !== password.value) {
    errors.value.confirm = 'Las contraseñas no coinciden.'
    valid = false
  }

  return valid
}

// MODIFICADA: Función para manejar el registro con mensaje de éxito
const onRegister = async () => {
  if (!validate()) return

  try {
    await auth.register(firstname.value, lastname.value, email.value, password.value)

    const notify = useNotificationStore()
    notify.show('¡Cuenta creada exitosamente!', 'success')

  } catch (err) {
    console.error('Error en registro:', err)
    // El error se muestra a través del computed property 'error'
    showSuccessMessage.value = false // Ocultar mensaje de éxito si hay error
  }
}

// Función para navegar al login
const goToLogin = () => {
  router.push({ name: 'login' })
}
</script>

<style scoped>
/* --- AÑADE ESTE BLOQUE DE ESTILOS --- */

.btn-group {
  @apply flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 pt-4;
}

.btn-submit {
  @apply w-full sm:w-auto px-8 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base;
}

.btn-register {
  @apply w-full sm:w-auto px-8 py-3 bg-white text-gray-800 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all text-sm sm:text-base;
}

/* --- FIN DEL BLOQUE A AÑADIR --- */
.container-principal {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
}

.contenedor-principal {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 72rem; /* max-w-6xl */
  margin-left: auto;
  margin-right: auto;
  padding: 2rem 1rem 2rem 1rem; /* py-8 px-4 */
}

@media(min-width: 1024px) {
  .contenedor-principal {
    flex-direction: row-reverse;
    padding-left: 2rem; /* lg:px-8 */
    padding-right: 2rem;
  }
}

.seccion-izquierda {
  width: 100%;
  margin-bottom: 2rem;
  padding-right: 4rem; /* lg:pr-16 */
}

@media(min-width: 1024px) {
  .seccion-izquierda {
    width: 60%;
    margin-bottom: 0;
  }
}

.titulo-subtitulo {
  margin-bottom: 2rem;
}

.titulo {
  font-weight: 700;
  font-size: 1.5rem; /* text-2xl */
  color: #1f2937; /* text-gray-800 */
  margin-bottom: 0.5rem;
  text-align: center;
}

@media(min-width: 640px) {
  .titulo {
    font-size: 1.875rem; /* sm:text-3xl */
  }
}

@media(min-width: 1024px) {
  .titulo {
    text-align: left;
  }
}

.subtitulo {
  font-size: 0.875rem; /* text-sm */
  color: #4b5563; /* text-gray-600 */
  text-align: center;
}

@media(min-width: 640px) {
  .subtitulo {
    font-size: 1rem; /* sm:text-base */
  }
}

@media(min-width: 1024px) {
  .subtitulo {
    text-align: left;
  }
}

.notificacion-exito {
  margin-bottom: 1.5rem;
  background-color: #d1fae5; /* bg-green-100 */
  border: 1px solid #10b981; /* border-green-500 */
  border-radius: 0.375rem; /* rounded-md */
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #047857; /* text-green-700 */
  font-weight: 500;
  font-size: 0.875rem; /* text-sm */
}

.icono-exito {
  width: 1.25rem; /* w-5 */
  height: 1.25rem; /* h-5 */
  flex-shrink: 0;
}

.formulario-registro {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.fila-superior {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media(min-width: 640px) {
  .fila-superior {
    flex-direction: row;
    gap: 2rem;
  }
}

.fila-superior > div {
  flex: 1;
}

.fila-media {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media(min-width: 640px) {
  .fila-media {
    flex-direction: row;
    gap: 2rem;
  }
}

.fila-media > div {
  flex: 1;
}

.label-campo {
  display: block;
  font-weight: 600;
  margin-bottom: 0.375rem;
  color: #374151; /* text-gray-700 */
}

.input-campo {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db; /* border-gray-300 */
  border-radius: 0.375rem; /* rounded-md */
  font-size: 1rem;
  color: #111827; /* text-gray-900 */
  outline-offset: 2px;
  transition: border-color 0.2s;
}

.input-campo:focus {
  border-color: #3b82f6; /* focus:border-blue-500 */
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3); /* focus:ring */
}

.error-text {
  color: #dc2626; /* text-red-600 */
  font-size: 0.875rem; /* text-sm */
  margin-top: 0.25rem;
}

.relative {
  position: relative;
}

.btn-mostrar-ocultar {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  color: #6b7280; /* text-gray-500 */
}

.btn-mostrar-ocultar:hover {
  color: #374151; /* text-gray-700 */
}

.icono-ojo {
  width: 1.25rem;
  height: 1.25rem;
}

.botones-accion {
  display: flex;
  gap: 1rem;
  justify-content: flex-start;
}

.btn-crear-cuenta {
  background-color: #3b82f6; /* bg-blue-500 */
  color: white;
  font-weight: 600;
  padding: 0.5rem 1.25rem;
  border-radius: 0.375rem;
  transition: background-color 0.2s;
}

.btn-crear-cuenta:hover:enabled {
  background-color: #2563eb; /* hover:bg-blue-600 */
}

.btn-crear-cuenta:disabled {
  background-color: #93c5fd; /* bg-blue-300 */
  cursor: not-allowed;
}

.btn-cancelar {
  background-color: transparent;
  color: #374151; /* text-gray-700 */
  font-weight: 600;
  padding: 0.5rem 1.25rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db; /* border-gray-300 */
  transition: background-color 0.2s, border-color 0.2s;
}

.btn-cancelar:hover {
  background-color: #f3f4f6; /* hover:bg-gray-100 */
  border-color: #9ca3af; /* hover:border-gray-400 */
}

.error-general {
  color: #dc2626; /* text-red-600 */
  font-weight: 600;
  margin-top: 1rem;
  text-align: center;
}

.seccion-derecha {
  display: none;
}

@media(min-width: 1024px) {
  .seccion-derecha {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 40%;
    gap: 1rem;
  }
}

.logo-container {
}

.logo {
  height: 10rem;     /* Tailwind h-40 */
  width: auto;
}

@media (min-width: 640px) { /* sm: breakpoint */
  .logo {
    height: 14rem;   /* Tailwind h-56 */
  }
}

@media (min-width: 1024px) { /* lg: breakpoint */
  .logo {
    height: 20rem;   /* Tailwind h-80 */
  }
}

.texto-innovaciencia {
  font-size: 1.25rem;
  font-weight: 700;
  color: #374151;
  text-align: center;
}
</style>

