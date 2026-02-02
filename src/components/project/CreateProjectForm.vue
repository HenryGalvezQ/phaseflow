<!-- src/components/project/CreateProjectForm.vue -->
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
            <h3 class="form-title">Crear nuevo proyecto</h3>
          </div>

          <!-- Formulario -->
          <form @submit.prevent="onSubmit" class="form-container">

            <!-- Campo Nombre del Proyecto -->
            <div class="field-group">
              <label for="name" class="field-label">
                Nombre del proyecto: <span class="required">*</span>
              </label>
              <input
                id="name"
                type="text"
                v-model="form.name"
                placeholder="Ingresa el nombre de tu proyecto"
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
              <div v-if="!nameError && form.name.trim() && !validatingName" class="field-success-message">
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
                placeholder="Añade una descripción del proyecto"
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

            <div class="field-estimated-tasks">
              <label for="estimatedTasks">Número estimado de tareas:</label>
              <input type="number" id="estimatedTasks" placeholder="Ingresa el número estimado de tareas" class="field-input" min="1" v-model="form.estimatedTasks">
            </div>

            <!-- Fila de campos: Fecha y Tipo -->
            <div class="row-fields">

              <!-- Campo Fecha estimada -->
              <div class="field-group field-half">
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

              <!-- Campo Tipo de Proyecto -->
              <div class="field-group field-half">
                <label for="type" class="field-label">
                  Selecciona el tipo de proyecto <span class="required">*</span>
                </label>
                <div class="select-wrapper">
                  <select
                    id="type"
                    v-model.number="form.typeId"
                    class="field-select"
                    :class="{ 'field-error': typeError }"
                    @blur="validateType"
                  >
                    <option disabled value="">Selecciona una opción</option>
                    <option v-for="type in types" :key="type.id" :value="type.id">
                      {{ type.name }}
                    </option>
                  </select>
                  <!-- Ícono del dropdown -->
                  <div class="select-icon">
                    <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </div>
                </div>
                <div v-if="typeError" class="field-error-message">
                  <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  {{ typeError }}
                </div>
                <p v-if="!loadingTypes && types.length === 0" class="field-warning-message">
                  <svg class="warning-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                  </svg>
                  No se cargaron tipos; revisa la consola
                </p>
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
                  Creando...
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
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import { getAllTypes } from '@/services/typeService'
import { createProject, checkProjectNameExists, validateProjectName } from '@/services/projectService'
import { useNotificationStore } from '@/store/notifications'


// Props / emisión de evento
const props = defineProps({
  visible: { type: Boolean, required: true },
  clientId: {type: Number, required: true}
})
const emit = defineEmits(['close'])

// Store de autenticación
const authStore = useAuthStore()

// Estado local del formulario
const form = ref({
  name: '',
  description: '',
  estimatedEndDate: '',
  typeId: '',
  estimatedTasks: 1
})

// Estados de validación
const nameError = ref('')
const descriptionError = ref('')
const dateError = ref('')
const typeError = ref('')
const validatingName = ref(false)

// Estados generales
const types = ref([])
const loadingTypes = ref(true)
const submitting = ref(false)
const showErrorMessage = ref('')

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
    form.value.typeId &&
    !nameError.value &&
    !descriptionError.value &&
    !dateError.value &&
    !typeError.value &&
    !validatingName.value
  )
})

// Cargar tipos al montar el componente
onMounted(async () => {
  try {
    const resp = await getAllTypes()
    types.value = Array.isArray(resp.data) ? resp.data : []
  } catch (err) {
    console.error('Error cargando tipos:', err)
    types.value = []
  } finally {
    loadingTypes.value = false
  }
})

// Limpiar timer al desmontar
onUnmounted(() => {
  if (nameValidationTimer) {
    clearTimeout(nameValidationTimer)
  }
})

// Funciones de validación
async function validateName() {
  const name = form.value.name?.trim()

  if (nameValidationTimer) {
    clearTimeout(nameValidationTimer)
  }

  const basicValidation = validateProjectName(name)
  if (!basicValidation.isValid) {
    nameError.value = basicValidation.errors[0]
    return
  }

  nameValidationTimer = setTimeout(async () => {
    try {
      validatingName.value = true
      nameError.value = ''

      const userId = authStore.user?.id
      if (!userId) {
        nameError.value = 'Usuario no autenticado'
        return
      }

      const nameCheck = await checkProjectNameExists(userId, name)

      if (nameCheck.exists) {
        nameError.value = `Ya existe un proyecto con el nombre "${name}". Por favor, elige un nombre diferente.`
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

function validateType() {
  if (!form.value.typeId) {
    typeError.value = 'Debes seleccionar un tipo de proyecto'
  } else {
    typeError.value = ''
  }
}

function closeForm(created, newProject) {
  form.value = {
    name: '',
    description: '',
    estimatedEndDate: '',
    typeId: ''
  }

  nameError.value = ''
  descriptionError.value = ''
  dateError.value = ''
  typeError.value = ''
  showErrorMessage.value = ''

  emit('close', { created, newProject })
}

function onCancel() {
  closeForm(false, null)
}

async function onSubmit() {
  await validateName()
  validateDescription()
  validateDate()
  validateType()

  if (nameError.value || descriptionError.value || dateError.value || typeError.value || validatingName.value) {
    showErrorMessage.value = 'Por favor corrige los errores antes de continuar'
    return
  }

  // --- INICIO DE LA CORRECCIÓN ---
  // Se usa el 'clientId' que viene de las props, en lugar del 'authStore'.
  if (!props.clientId) {
    showErrorMessage.value = 'No se detectó clientId. Recarga la página e inténtalo de nuevo.'
    return
  }
  // --- FIN DE LA CORRECCIÓN ---

  submitting.value = true
  showErrorMessage.value = ''

  try {
    const payload = {
      name: form.value.name.trim(),
      description: form.value.description.trim(),
      estimatedEndDate: form.value.estimatedEndDate,
      clientId: props.clientId, // Se usa la prop 'clientId'
      numTasks: form.value.estimatedTasks,
      typeId: form.value.typeId
    }

    const newProject = await createProject(payload)
    const notify = useNotificationStore()
    notify.show('¡Proyecto creado con éxito!')

    closeForm(true, newProject)

  } catch (err) {
    console.error('Error al crear proyecto:', err)

    if (err.message && err.message.includes('Ya existe')) {
      nameError.value = err.message
      showErrorMessage.value = 'Error de validación en el formulario'
    } else {
      showErrorMessage.value = err.message || 'Ocurrió un error al crear el proyecto. Inténtalo de nuevo.'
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

.field-warning-message {
  @apply flex items-center space-x-2 text-sm text-amber-600 mt-1;
}

.error-icon,
.success-icon,
.warning-icon {
  @apply w-4 h-4 flex-shrink-0;
}

.field-helper-text {
  @apply text-xs text-gray-500 mt-1;
}
.submitting-content {
  @apply flex items-center space-x-2;
}

.submitting-icon {
  @apply w-4 h-4 animate-spin;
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

/* Campo de fecha - ocultar ícono duplicado en desktop */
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

/* Fila de campos */
.row-fields {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.field-half {
  width: 100%;
}

/* Wrapper para selects */
.select-wrapper {
  position: relative;
}

/* Selects */
.field-select {
  width: 100%;
  padding: 0.75rem 1rem;
  padding-right: 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  appearance: none;
  transition: all 0.15s ease-in-out;
}

.field-select:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

/* Ícono del select */
.select-icon {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.icon-chevron {
  width: 1.25rem;
  height: 1.25rem;
  color: #9ca3af;
}

/* Texto de error */
.error-text {
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 0.25rem;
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

  .row-fields {
    flex-direction: row;
    gap: 1rem;
  }

  .field-half {
    flex: 1;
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

.field-estimated-tasks {
  display: flex;
  gap: 10px;
}
</style>
