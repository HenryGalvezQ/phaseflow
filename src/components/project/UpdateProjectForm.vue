<!-- src/components/project/UpdateProjectForm.vue -->
<template>
  <!-- Overlay con fondo semitransparente -->
  <div v-if="visible" class="modal-overlay">

    <!-- Modal principal -->
    <div class="modal-container">

      <!-- Contenedor principal -->
      <div class="content-wrapper">

        <!-- Sección del formulario -->
        <div class="form-section">

          <!-- Título del formulario -->
          <div class="form-header">
            <h3 class="form-title">Modificar proyecto</h3>
          </div>

          <!-- Formulario -->
          <form @submit.prevent="onConfirm" class="form-container">

            <!-- Campo Nombre del Proyecto -->
            <div class="field-group">
              <label for="name" class="field-label">
                Nombre del proyecto: <span class="required">*</span>
              </label>
              <input
                id="name"
                type="text"
                v-model="form.name"
                placeholder="Ingresa el nombre del proyecto"
                class="field-input"
                :class="{ 'field-error': nameError }"
                @blur="validateName"
                @input="clearNameError"
                maxlength="100"
              />
              <!-- Mensaje de validación de nombre -->
              <div v-if="validatingName" class="validating-message">
                <svg class="validating-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Verificando disponibilidad del nombre...
              </div>
              <div v-if="nameError" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ nameError }}
              </div>
              <div v-if="!nameError && form.name.trim() && !validatingName && nameChanged" class="field-success-message">
                <svg class="success-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                Nombre disponible
              </div>
            </div>

            <!-- Campo Descripción -->
            <div class="field-group">
              <label for="description" class="field-label">
                Descripción del proyecto: <span class="required">*</span>
              </label>
              <textarea
                id="description"
                v-model="form.description"
                rows="4"
                placeholder="Ingresa la descripción del proyecto"
                class="field-textarea"
                :class="{ 'field-error': descriptionError }"
                @blur="validateDescription"
                maxlength="500"
              ></textarea>
              <div v-if="descriptionError" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ descriptionError }}
              </div>
              <div class="field-helper-text">
                {{ form.description.length }}/500 caracteres
              </div>
            </div>

            <!-- Campo Numero Estimado Tareas -->
              <div class="field-group">
              <label for="description" class="field-label">
                Número Estimado de Tareas: <span class="required">*</span>
              </label>
              <input
                id="numTasks"
                placeholder="Ingresa el número estimado de tareas"
                class="field-input"
                v-model="form.numTasks"
                :class="{ 'field-error': descriptionError }"
                @blur="validateDescription"
                type="number"
                min="1"
              />
              <div v-if="descriptionError" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ descriptionError }}
              </div>
            </div>

            <!-- Campo Fecha estimada de fin -->
            <div class="field-group">
              <label for="estimatedEndDate" class="field-label">
                Fecha estimada de fin <span class="required">*</span>
              </label>
              <input
                id="estimatedEndDate"
                type="date"
                v-model="form.estimatedEndDate"
                class="field-input field-date"
                :class="{ 'field-error': dateError }"
                :min="minDate"
                @blur="validateDate"
              />
              <div v-if="dateError" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ dateError }}
              </div>
            </div>

            <!-- Botones de acción -->
            <div class="button-group">
              <!-- Botón Confirmar -->
              <button
                type="submit"
                :disabled="submitting || !isFormValid"
                class="btn-confirm"
                :class="{ 'btn-disabled': submitting || !isFormValid }"
              >
                <span v-if="!submitting">Confirmar</span>
                <span v-else class="submitting-content">
                  <svg class="submitting-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                  </svg>
                  Actualizando...
                </span>
              </button>

              <!-- Botón Cancelar -->
              <button
                type="button"
                @click="onCancel"
                class="btn-cancel"
                :disabled="submitting"
              >
                Cancelar
              </button>
            </div>

            <!-- Mostrar mensaje de error general -->
            <div v-if="showErrorMessage" class="general-error-message">
              <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ showErrorMessage }}
            </div>

          </form>
        </div>

        <!-- Sección derecha - Logo y texto -->
        <div class="logo-section">
          <!-- Logo -->
          <div class="logo-container">
            <img
              src="/src/assets/images/logo-sigepro.png"
              alt="Logo SIGEPRO"
              class="logo-image"
            >
          </div>
          <!-- Texto Innovaciencia Perú -->
          <h2 class="company-name">Innovaciencia Perú</h2>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/store/auth'
import { updateProject, checkProjectNameExists, validateProjectName } from '@/services/projectService'
import { useNotificationStore } from '@/store/notifications'
import { toRaw } from 'vue'

// Props / emisión
const props = defineProps({
  visible: { type: Boolean, required: true },
  project: { type: Object, required: true } // ProjectDTO con campos actuales
})
const emit = defineEmits(['close'])

// Store de autenticación
const authStore = useAuthStore()

// Estado del formulario
const form = ref({
  name: '',
  description: '',
  estimatedEndDate: '',
  startDate: props.project.startDate,
  numTasks: 1,
})

// Estados de validación
const nameError = ref('')
const descriptionError = ref('')
const dateError = ref('')
const validatingName = ref(false)

// Estados generales
const submitting = ref(false)
const showErrorMessage = ref('')

// Estados para rastrear cambios
const originalData = ref({})
const nameChanged = ref(false)

// Timer para debounce de validación de nombre
let nameValidationTimer = null

// Fecha mínima (hoy)
const minDate = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toISOString().split('T')[0]
})

// Computed para verificar si el formulario es válido
const isFormValid = computed(() => {
  return (
    form.value.name.trim() &&
    form.value.description.trim() &&
    form.value.estimatedEndDate &&
    !nameError.value &&
    !descriptionError.value &&
    !dateError.value &&
    !validatingName.value
  )
})

// Watcher para detectar cambios en el nombre
watch(() => form.value.name, (newName) => {
  nameChanged.value = newName !== originalData.value.name
})

// Al montar, prellenar con datos del proyecto actual
onMounted(() => {
  if (props.project) {
    form.value.name = props.project.name || ''
    form.value.description = props.project.description || ''
    form.value.estimatedEndDate = props.project.estimatedEndDate || ''

    // Guardar datos originales para comparación
    originalData.value = {
      name: props.project.name || '',
      description: props.project.description || '',
      estimatedEndDate: props.project.estimatedEndDate || ''
    }
  }
})

// Limpiar timer al desmontar
onUnmounted(() => {
  if (nameValidationTimer) {
    clearTimeout(nameValidationTimer)
  }
})

watch(
  () => props.project,
  (newVal) => {
    console.log('Nuevo project (Proxy):', newVal)
    console.log('Nuevo project (sin Proxy):', toRaw(newVal))
    console.log('JSON:', JSON.stringify(newVal, null, 2))
  },
  { immediate: true } // se ejecuta también al inicio
)


// Funciones de validación
async function validateName() {
  const name = form.value.name?.trim()

  // Limpiar timer anterior
  if (nameValidationTimer) {
    clearTimeout(nameValidationTimer)
  }

  // Validación básica
  const basicValidation = validateProjectName(name)
  if (!basicValidation.isValid) {
    nameError.value = basicValidation.errors[0]
    return
  }

  // Si el nombre no cambió, no necesitamos validar duplicados
  if (name === originalData.value.name) {
    nameError.value = ''
    return
  }

  // Validar duplicados con debounce
  nameValidationTimer = setTimeout(async () => {
    try {
      validatingName.value = true
      nameError.value = ''

      const userId = authStore.user?.id
      if (!userId) {
        nameError.value = 'Usuario no autenticado'
        return
      }

      // Verificar duplicados excluyendo el proyecto actual
      const nameCheck = await checkProjectNameExists(userId, name, props.project.id)

      if (nameCheck.exists) {
        nameError.value = `Ya existe otro proyecto con el nombre "${name}". Por favor, elige un nombre diferente.`
      }
    } catch (error) {
      console.error('Error validando nombre:', error)
      nameError.value = 'Error al validar el nombre del proyecto'
    } finally {
      validatingName.value = false
    }
  }, 500)
}

function clearNameError() {
  if (nameError.value) {
    nameError.value = ''
  }
}

function validateDescription() {
  const description = form.value.description?.trim()

  if (!description) {
    descriptionError.value = 'La descripción es requerida'
  } else if (description.length < 10) {
    descriptionError.value = 'La descripción debe tener al menos 10 caracteres'
  } else if (description.length > 500) {
    descriptionError.value = 'La descripción no puede exceder 500 caracteres'
  } else {
    descriptionError.value = ''
  }
}

function validateDate() {
  const date = form.value.estimatedEndDate

  if (!date) {
    dateError.value = 'La fecha estimada de fin es requerida'
  } else {
    const selectedDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      dateError.value = 'La fecha debe ser igual o posterior a hoy'
    } else {
      dateError.value = ''
    }
  }
}

// Función para cancelar la modificación
function onCancel() {
  // Limpiar errores
  nameError.value = ''
  descriptionError.value = ''
  dateError.value = ''
  showErrorMessage.value = ''

  emit('close', { updated: false, payload: null })
}

// Función para confirmar la modificación
async function onConfirm() {
  // Validar todos los campos
  await validateName()
  validateDescription()
  validateDate()

  // Si hay errores, no continuar
  if (nameError.value || descriptionError.value || dateError.value || validatingName.value) {
    showErrorMessage.value = 'Por favor corrige los errores antes de continuar'
    return
  }

  submitting.value = true
  showErrorMessage.value = ''

  try {
    const updatePayload = {
      name: form.value.name.trim(),
      description: form.value.description.trim(),
      startDate: form.value.startDate,
      estimatedEndDate: form.value.estimatedEndDate,
      numTasks: form.value.numTasks
    }

    const updatedProject = await updateProject(props.project.id, updatePayload)
    //mensajes de éxito
    const notify = useNotificationStore()
    notify.show('¡Proyecto actualizado con éxito!')

    emit('close', { updated: true, payload: updatedProject })

  } catch (err) {
    console.error('Error al actualizar proyecto:', err)

    // Mostrar error específico si es de nombre duplicado
    if (err.message && err.message.includes('Ya existe')) {
      nameError.value = err.message
      showErrorMessage.value = 'Error de validación en el formulario'
    } else {
      showErrorMessage.value = err.message || 'Ocurrió un error al actualizar el proyecto. Inténtalo de nuevo.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* Overlay del modal */
.modal-overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
}

/* Estados de error */
.field-error {
  @apply border-red-500 focus:ring-red-500 focus:border-red-500;
}

/* Mensajes de validación */
.validating-message {
  @apply flex items-center space-x-2 text-sm text-blue-600 mt-1;
}

.validating-icon {
  @apply w-4 h-4 animate-spin;
}

.field-error-message {
  @apply flex items-center space-x-2 text-sm text-red-600 mt-1;
}

.field-success-message {
  @apply flex items-center space-x-2 text-sm text-green-600 mt-1;
}

.error-icon,
.success-icon {
  @apply w-4 h-4 flex-shrink-0;
}

.field-helper-text {
  @apply text-xs text-gray-500 mt-1;
}

.required {
  @apply text-red-500;
}

.submitting-content {
  @apply flex items-center space-x-2;
}

.submitting-icon {
  @apply w-4 h-4 animate-spin;
}

.general-error-message {
  @apply flex items-center space-x-2 text-sm text-red-600 mt-4 p-3 bg-red-50 border border-red-200 rounded-md;
}

.btn-disabled {
  @apply opacity-50 cursor-not-allowed;
}

/* Container principal del modal */
.modal-container {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 0.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  width: 100%;
  max-width: 64rem;
  padding: 1.5rem;
  max-height: 90vh;
  overflow-y: auto;
}

/* Wrapper del contenido principal */
.content-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 500px;
}

/* Sección del formulario */
.form-section {
  width: 100%;
  margin-bottom: 2rem;
}

/* Header del formulario */
.form-header {
  margin-bottom: 1.5rem;
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
  text-align: center;
}

/* Container del formulario */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Grupos de campos */
.field-group {
  display: flex;
  flex-direction: column;
}

/* Labels de los campos */
.field-label {
  display: block;
  font-size: 1rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

/* Inputs de texto */
.field-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  transition: all 0.15s ease-in-out;
}

.field-input::placeholder {
  color: #9ca3af;
}

.field-input:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

/* Campo de fecha - sin ícono duplicado */
.field-date {
  position: relative;
}

/* Textarea */
.field-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  resize: none;
  transition: all 0.15s ease-in-out;
}

.field-textarea::placeholder {
  color: #9ca3af;
}

.field-textarea:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

/* Grupo de botones */
.button-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 1rem;
}

/* Botón confirmar */
.btn-confirm {
  padding: 0.75rem 2rem;
  background-color: #1f2937;
  color: white;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  width: 100%;
}

.btn-confirm:hover:not(.btn-disabled) {
  background-color: #374151;
}

.btn-confirm:focus {
  outline: none;
  ring: 2px;
  ring-color: #6b7280;
  ring-offset: 2px;
}

.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Botón cancelar */
.btn-cancel {
  padding: 0.75rem 2rem;
  background-color: white;
  color: #1f2937;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: 1px solid #d1d5db;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  width: 100%;
}

.btn-cancel:hover {
  background-color: #f9fafb;
}

.btn-cancel:focus {
  outline: none;
  ring: 2px;
  ring-color: #9ca3af;
  ring-offset: 2px;
}

/* Sección del logo */
.logo-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
}

/* Container del logo */
.logo-container {
  margin-bottom: 1.5rem;
}

.logo-image {
  height: 6rem;
  width: auto;
}

/* Nombre de la empresa */
.company-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}

/* Media queries para responsive */

/* Tablet y desktop pequeño */
@media (min-width: 768px) {
  .modal-container {
    padding: 2rem;
  }

  .form-title {
    font-size: 1.875rem;
    text-align: left;
  }

  .button-group {
    flex-direction: row;
    justify-content: flex-start;
  }

  .btn-confirm,
  .btn-cancel {
    width: auto;
    padding: 0.75rem 2rem;
  }

  .company-name {
    font-size: 1.5rem;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .content-wrapper {
    flex-direction: row;
    align-items: stretch;
  }

  .form-section {
    width: 66.666667%;
    padding-right: 2rem;
    margin-bottom: 0;
  }

  .logo-section {
    width: 33.333333%;
    padding-left: 2rem;
    padding-top: 0;
  }

  .logo-image {
    height: 8rem;
  }
}

/* Desktop grande */
@media (min-width: 1280px) {
  .modal-container {
    padding: 2.5rem;
  }

  .form-title {
    font-size: 2rem;
  }

  .company-name {
    font-size: 1.75rem;
  }
}
</style>
