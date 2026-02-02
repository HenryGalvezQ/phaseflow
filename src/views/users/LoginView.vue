<template>
  <div class="container-bg">
    <div class="container-main">
      <div class="left-section">
        <div class="logo-container">
          <img
            src="/src/assets/images/logo_completo.png"
            alt="Logo SIGEPRO"
            class="logo-img"
          />
        </div>
      </div>

      <div class="right-section">
        <div class="form-header">
          <h1 class="form-title">Bienvenido a SIGEPRO</h1>
          <p class="form-subtitle">Sistema de Gestión de Proyectos de Investigación</p>
        </div>

        <form @submit.prevent="onSubmit" novalidate class="form-space-y">

          <div>
            <label for="email" class="label-text">
              Correo electrónico:
            </label>
            <input
              id="email"
              type="email"
              v-model="email"
              required
              placeholder="Ingresa tu correo electrónico"
              class="input-base"
            />
            <p v-if="errors.email" class="error-text">{{ errors.email }}</p>
          </div>

          <div>
            <div class="flex justify-between items-center mb-2">
              <label for="password" class="label-text mb-0">
                Contraseña:
              </label>
              <router-link 
                to="/forgot-password" 
                class="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </router-link>
            </div>
            
            <div class="relative-container">
              <input
                id="password"
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                required
                minlength="6"
                placeholder="Ingresa tu contraseña"
                class="input-base pr-12"
              />
              <button
                type="button"
                @click="togglePasswordVisibility"
                class="btn-password-toggle"
                tabindex="-1"
              >
                <svg v-if="!showPassword" class="icon-eye" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="icon-eye" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              </button>
            </div>
            <p v-if="errors.password" class="error-text">{{ errors.password }}</p>
          </div>

          <div class="btn-group justify-center"> <button
              type="submit"
              :disabled="loading"
              class="btn-submit w-full sm:w-auto"
            >
              {{ loading ? 'Accediendo...' : 'Ingresar' }}
            </button>

            <button
              type="button"
              @click="goToRegister"
              class="btn-register w-full sm:w-auto"
            >
              Crear cuenta
            </button>
          </div>

          <div class="relative my-6">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-300"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 text-gray-500 bg-white/0 backdrop-blur-sm font-medium">O inicia sesión con</span>
            </div>
          </div>

          <div class="flex justify-center w-full">
            <div class="google-btn-wrapper">
              <GoogleLogin :callback="handleGoogleCallback" />
            </div>
          </div>

          <p v-if="error" class="error-general">
            {{ error }}
          </p>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'

const router = useRouter()
const authStore = useAuthStore()

// Estados
const email = ref('')
const password = ref('')
const errors = ref({ email: '', password: '' })
const showPassword = ref(false)

// Computed
const loading = computed(() => authStore.loading)
const error = computed(() => authStore.error)

// Métodos
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const validate = () => {
  errors.value = { email: '', password: '' }
  let valid = true

  if (!email.value) {
    errors.value.email = 'El email es obligatorio.'
    valid = false
  } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
    errors.value.email = 'Formato de email inválido.'
    valid = false
  }

  if (!password.value) {
    errors.value.password = 'El password es obligatorio.'
    valid = false
  } else if (password.value.length < 6) {
    errors.value.password = 'El password debe tener al menos 6 caracteres.'
    valid = false
  }

  return valid
}

const onSubmit = async () => {
  if (!validate()) return
  try {
    await authStore.login(email.value, password.value)
  } catch (err) {
    console.error('Error en login:', err)
  }
}

const handleGoogleCallback = async (response) => {
  if (response.credential) {
    try {
      await authStore.loginWithGoogle(response.credential)
    } catch (err) {
      console.error('Error en login con Google:', err)
    }
  }
}

const goToRegister = () => {
  router.push({ name: 'register' })
}
</script>

<style scoped>
/* Estilos idénticos a LoginView original y RegisterView */

.container-bg {
  @apply min-h-screen flex items-center justify-center;
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
}

.container-main {
  @apply flex flex-col lg:flex-row items-center justify-center w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8;
}

.left-section {
  @apply flex flex-col items-center justify-center w-full lg:w-1/2 lg:pr-12 mb-8 lg:mb-0;
}

.logo-container {
  @apply mb-8;
}

.logo-img {
  @apply h-40 sm:h-56 lg:h-80 w-auto;
}

.right-section {
  @apply w-full lg:w-1/2 lg:pl-12 max-w-md lg:max-w-none;
}

.form-header {
  @apply mb-8;
}

.form-title {
  @apply text-2xl sm:text-3xl font-bold text-gray-800 mb-2 text-center lg:text-left;
}

.form-subtitle {
  @apply text-gray-600 text-sm sm:text-base text-center lg:text-left;
}

.form-space-y {
  @apply space-y-6;
}

.label-text {
  @apply block text-sm sm:text-base font-medium text-gray-700 mb-2;
}

.input-base {
  @apply w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all text-sm sm:text-base;
}

.relative-container {
  @apply relative;
}

.pr-12 {
  padding-right: 3rem; 
}

.btn-password-toggle {
  @apply absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors;
}

.icon-eye {
  @apply h-5 w-5;
}

.error-text {
  @apply text-red-500 text-sm mt-1;
}

/* Botones Nativos */
.btn-group {
  @apply flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 pt-4;
}

.btn-submit {
  @apply px-8 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base;
}

.btn-register {
  @apply px-8 py-3 bg-white text-gray-800 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all text-sm sm:text-base;
}

.error-general {
  @apply text-red-600 text-sm text-center mt-4;
}

/* ESTILOS PARA EL BOTÓN DE GOOGLE (Ajuste visual)
   Forzamos un contenedor que imite el ancho y alineación de los otros botones.
   Nota: El botón de Google viene con sus propios estilos en iframe, 
   pero podemos controlar su contenedor.
*/
.google-btn-wrapper {
  @apply w-full sm:w-auto flex justify-center;
}
</style>