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
          <h1 class="form-title">Recuperar Contraseña</h1>
          <p class="form-subtitle">Sigue los pasos para restablecer tu acceso</p>
        </div>

        <div class="stepper-wrapper">
          <div class="step-item" :class="{ 'active': step >= 1 }">
            <div class="step-circle">1</div>
            <span class="step-label">Correo</span>
          </div>
          <div class="step-line" :class="{ 'active': step >= 2 }"></div>
          <div class="step-item" :class="{ 'active': step >= 2 }">
            <div class="step-circle">2</div>
            <span class="step-label">Código</span>
          </div>
          <div class="step-line" :class="{ 'active': step >= 3 }"></div>
          <div class="step-item" :class="{ 'active': step >= 3 }">
            <div class="step-circle">3</div>
            <span class="step-label">Cambio</span>
          </div>
        </div>

        <div class="form-space-y">
          
          <form v-if="step === 1" @submit.prevent="handleRequestCode">
            <div>
              <label for="email" class="label-text">
                Correo electrónico:
              </label>
              <input
                id="email"
                type="email"
                v-model="email"
                required
                placeholder="Ingresa tu correo registrado"
                class="input-base"
              />
            </div>

            <div class="btn-group">
              <button
                type="submit"
                :disabled="loading"
                class="btn-submit"
              >
                {{ loading ? 'Enviando...' : 'Enviar Código' }}
              </button>
            </div>
          </form>

          <form v-if="step === 2" @submit.prevent="handleVerifyCode">
            <div class="text-center mb-4">
              <p class="text-sm text-gray-600">
                Hemos enviado un código a <span class="font-semibold">{{ email }}</span>
              </p>
            </div>

            <div>
              <label for="code" class="label-text">
                Código de verificación:
              </label>
              <input
                id="code"
                type="text"
                v-model="code"
                required
                maxlength="6"
                placeholder="Ej: 123456"
                class="input-base text-center tracking-widest font-bold text-lg"
              />
            </div>

            <div class="btn-group flex-col gap-3">
              <button
                type="submit"
                :disabled="loading"
                class="btn-submit"
              >
                {{ loading ? 'Verificando...' : 'Verificar Código' }}
              </button>
              
              <button
                type="button"
                @click="step = 1"
                class="text-sm text-blue-600 hover:text-blue-800 font-medium underline decoration-transparent hover:decoration-blue-800 transition-all"
              >
                Corregir correo electrónico
              </button>
            </div>
          </form>

          <form v-if="step === 3" @submit.prevent="handleResetPassword">
            <div class="mb-4">
              <label for="newPassword" class="label-text">Nueva Contraseña:</label>
              <div class="relative">
                <input
                  id="newPassword"
                  :type="showPassword ? 'text' : 'password'"
                  v-model="newPassword"
                  required
                  minlength="8"
                  placeholder="Mínimo 8 caracteres"
                  class="input-base pr-12"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="btn-mostrar-ocultar"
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
            </div>

            <div>
              <label for="confirmPassword" class="label-text">Confirmar Contraseña:</label>
              <input
                id="confirmPassword"
                type="password"
                v-model="confirmPassword"
                required
                placeholder="Repite la contraseña"
                class="input-base"
              />
            </div>

            <div class="btn-group mt-6">
              <button
                type="submit"
                :disabled="loading"
                class="btn-submit"
              >
                {{ loading ? 'Guardando...' : 'Cambiar Contraseña' }}
              </button>
            </div>
          </form>

        </div>

        <div class="mt-8 text-center border-t border-gray-200 pt-6">
          <router-link :to="{ name: 'login' }" class="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver al inicio de sesión
          </router-link>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { forgotPassword, verifyToken, resetPassword } from '@/services/authService'
import { useNotificationStore } from '@/store/notifications'

const router = useRouter()
const notify = useNotificationStore()

// Estado General
const step = ref(1)
const loading = ref(false)
const showPassword = ref(false)

// Datos del Formulario
const email = ref('')
const code = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// Paso 1: Enviar correo
const handleRequestCode = async () => {
  if (!email.value) return
  
  loading.value = true
  try {
    await forgotPassword(email.value)
    notify.show('Código enviado a tu correo', 'success')
    step.value = 2
  } catch (error) {
    console.error(error)
    const msg = error.response?.data?.message || 'Error al enviar el código. Verifica el correo.'
    notify.show(msg, 'error')
  } finally {
    loading.value = false
  }
}

// Paso 2: Verificar código
const handleVerifyCode = async () => {
  if (!code.value || code.value.length < 6) {
    notify.show('Ingresa un código válido de 6 dígitos', 'warning')
    return
  }

  loading.value = true
  try {
    await verifyToken(email.value, code.value)
    notify.show('Código verificado correctamente', 'success')
    step.value = 3
  } catch (error) {
    console.error(error)
    const msg = error.response?.data?.message || 'Código inválido o expirado.'
    notify.show(msg, 'error')
  } finally {
    loading.value = false
  }
}

// Paso 3: Cambiar Contraseña
const handleResetPassword = async () => {
  // 1. Validación de longitud
  if (newPassword.value.length < 8) {
    notify.show('La contraseña debe tener al menos 8 caracteres', 'warning')
    return
  }

  // 2. NUEVA Validación de complejidad (Igual que en Registro)
  const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!pwdRegex.test(newPassword.value)) {
    notify.show('La contraseña debe tener: Mayúscula, minúscula y número.', 'warning')
    return
  }

  // 3. Validación de coincidencia
  if (newPassword.value !== confirmPassword.value) {
    notify.show('Las contraseñas no coinciden', 'error')
    return
  }

  loading.value = true
  try {
    await resetPassword(email.value, code.value, newPassword.value)
    notify.show('¡Contraseña actualizada! Inicia sesión ahora.', 'success')
    setTimeout(() => { router.push({ name: 'login' }) }, 1500)
  } catch (error) {
    console.error(error)
    // Mostrar mensaje exacto del backend si existe
    const msg = error.response?.data?.message || 'Error al restablecer la contraseña.'
    notify.show(msg, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ESTILOS BASE (Reutilizando estructura de LoginView/RegisterView) */

.container-bg {
  @apply min-h-screen flex items-center justify-center;
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
}

.container-main {
  @apply flex flex-col lg:flex-row items-center justify-center w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8;
}

/* Sección Izquierda (Logo) */
.left-section {
  @apply flex flex-col items-center justify-center w-full lg:w-1/2 lg:pr-12 mb-8 lg:mb-0;
}

.logo-container {
  @apply mb-8;
}

.logo-img {
  @apply h-40 sm:h-56 lg:h-80 w-auto;
}

/* Sección Derecha (Formulario) */
.right-section {
  @apply w-full lg:w-1/2 lg:pl-12 max-w-md lg:max-w-none bg-white p-8 rounded-xl shadow-lg lg:shadow-none lg:bg-transparent;
}

/* Tipografía */
.form-header {
  @apply mb-8 text-center lg:text-left;
}

.form-title {
  @apply text-2xl sm:text-3xl font-bold text-gray-800 mb-2;
}

.form-subtitle {
  @apply text-gray-600 text-sm sm:text-base;
}

.form-space-y {
  @apply space-y-6;
}

.label-text {
  @apply block text-sm sm:text-base font-medium text-gray-700 mb-2;
}

/* Inputs */
.input-base {
  @apply w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all text-sm sm:text-base;
}

.relative {
  position: relative;
}
.pr-12 {
  padding-right: 3rem;
}

/* Botón Ojo (Mostrar Password) */
.btn-mostrar-ocultar {
  @apply absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors;
  background: transparent;
  border: none;
  cursor: pointer;
}
.icon-eye {
  @apply h-5 w-5;
}

/* Botones Generales */
.btn-group {
  @apply flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0 pt-4;
}

.btn-submit {
  @apply w-full px-8 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base;
}

/* ESTILOS DEL STEPPER */
.stepper-wrapper {
  @apply flex items-center justify-between mb-8 px-2;
}
.step-item {
  @apply flex flex-col items-center relative z-10;
}
.step-circle {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300;
  background-color: #fff;
  border-color: #d1d5db;
  color: #6b7280;
}
.step-item.active .step-circle {
  border-color: #1f2937; /* gray-800 */
  background-color: #1f2937;
  color: #fff;
}
.step-label {
  @apply text-xs mt-1 font-medium text-gray-500 transition-colors;
}
.step-item.active .step-label {
  @apply text-gray-800 font-bold;
}
.step-line {
  @apply flex-1 h-1 bg-gray-200 mx-2 transition-all duration-300;
}
.step-line.active {
  @apply bg-gray-800;
}
</style>