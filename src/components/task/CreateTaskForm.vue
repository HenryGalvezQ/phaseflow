<!-- src/components/task/CreateTaskForm.vue -->
<template>
  <div v-if="visible" class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">
        <div class="form-section">
          <div class="form-header">
            <h3 class="form-title">Crear Nueva Tarea</h3>
          </div>
          <form @submit.prevent="onSubmit" class="form-container">

            <div class="field-group">
              <label for="title" class="field-label">
                Título de la tarea: <span class="required">*</span>
              </label>
              <input
                id="title"
                type="text"
                v-model="form.title"
                class="field-input"
                placeholder="Escribe el título de la tarea"
                maxlength="100"
                :class="{ 'field-error': errors.title }"
                @blur="validateTitle"
              />
              <div v-if="errors.title" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {{ errors.title }}
              </div>
              <div class="field-helper-text">
                {{ form.title.length }}/100 caracteres
              </div>
            </div>

            <div class="field-group">
              <label for="description" class="field-label">
                Descripción de la tarea: <span class="required">*</span>
              </label>
              <textarea id="description" v-model="form.description" rows="3"
                placeholder="Añade una descripción para la tarea" class="field-textarea"
                :class="{ 'field-error': errors.description }" @blur="validateDescription" maxlength="500"></textarea>
              <div v-if="errors.description" class="field-error-message">
                <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {{ errors.description }}
              </div>
              <div class="field-helper-text">
                {{ form.description.length }}/500 caracteres
              </div>
            </div>

            <div class="row-fields">
              <div class="field-group field-half">
                <label for="startDate" class="field-label">
                  Fecha de Inicio <span class="required">*</span>
                </label>
                <input id="startDate" type="date" v-model="form.startDate" class="field-input field-date"
                  :class="{ 'field-error': errors.startDate }" :min="minDate" :max="estimatedEndDate"
                  @blur="validateStartDate" />
                <div v-if="errors.startDate" class="field-error-message">
                  {{ errors.startDate }}
                </div>
              </div>

              <div class="field-group field-half">
                <label for="endDate" class="field-label">
                  Fecha Límite <span class="required">*</span>
                </label>
                <input id="endDate" type="date" v-model="form.endDate" class="field-input field-date"
                  :class="{ 'field-error': errors.endDate }" :min="form.startDate || minDate" :max="estimatedEndDate"
                  @blur="validateEndDate" />
                <div v-if="errors.endDate" class="field-error-message">
                  {{ errors.endDate }}
                </div>
              </div>
            </div>

            <div class="row-fields">
              <div class="field-group field-half">
                <label for="priority" class="field-label">
                  Prioridad <span class="required">*</span>
                </label>
                <div class="select-wrapper">
                  <select id="priority" v-model="form.priorityId" class="field-select"
                    :class="{ 'field-error': errors.priority }" @blur="validatePriority">
                    <option disabled value="">Selecciona una prioridad</option>
                    <option v-for="p in priorities" :key="p.id" :value="p.id">
                      {{ p.name }}
                    </option>
                  </select>
                  <div class="select-icon">
                    <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <div v-if="errors.priority" class="field-error-message">
                  {{ errors.priority }}
                </div>
              </div>

              <div class="field-group field-half">
                <label for="assignedUserId" class="field-label">
                  Asignar a <span class="required">*</span>
                </label>
                <div class="select-wrapper">
                  <select id="assignedUserId" v-model="form.assignedUserId" class="field-select"
                    :class="{ 'field-error': errors.assignedUserId }" @blur="validateAssignedUser">
                    <option disabled value="">Selecciona un colaborador</option>
                    <option v-for="user in collaborators" :key="user.id" :value="user.id">
                      {{ user.firstName }} {{ user.lastName }}
                    </option>
                  </select>
                  <div class="select-icon">
                    <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <div v-if="errors.assignedUserId" class="field-error-message">
                  {{ errors.assignedUserId }}
                </div>
              </div>
            </div>


            <div class="button-group">
              <button type="submit" :disabled="submitting || !isFormValid" class="btn-confirm"
                :class="{ 'btn-disabled': submitting || !isFormValid }">
                <span v-if="!submitting">Confirmar</span>
                <span v-else class="submitting-content">
                  <svg class="submitting-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Creando...
                </span>
              </button>

              <button type="button" @click="onCancel" class="btn-cancel" :disabled="submitting">
                Cancelar
              </button>
            </div>

            <div v-if="generalError" class="general-error-message">
              {{ generalError }}
            </div>
          </form>
        </div>
        <div class="logo-section">
          <div class="logo-container">
            <img src="/src/assets/images/logo-sigepro.png" alt="Logo SIGEPRO" class="logo-image">
          </div>
          <h2 class="company-name">Innovaciencia Perú</h2>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useNotificationStore } from '@/store/notifications'
import { getAllUsers } from '@/services/clientService'
import { createTask, getAllPriorities, getTasksByProjectId } from '@/services/taskService'
import { getPhasesByProjectId, updatePhase } from '@/services/phaseService'

const props = defineProps({
  visible: { type: Boolean, required: true },
  projectId: { type: Number, required: true },
  phaseId: { type: Number, required: true },
  estimatedEndDate: { type: String, required: true },
  lastPhaseEndDate: { type: String, required: false }
})

const lastTaskEndDate = ref(null)
const emit = defineEmits(['close'])

const form = ref({
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  priorityId: '',
  assignedUserId: '',
})

const errors = ref({
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  priority: '',
  assignedUserId: '',
})

const priorities = ref([])
const collaborators = ref([])
const submitting = ref(false)
const generalError = ref('')

const notify = useNotificationStore()

const minDate = computed(() => {
  // Si hay una fecha final de la última tarea en la fase, usar el día siguiente
  if (lastTaskEndDate.value) {
    const lastDate = new Date(lastTaskEndDate.value)
    lastDate.setDate(lastDate.getDate() + 1)
    return lastDate.toISOString().split('T')[0]
  }
  
  // Si no hay tareas en la fase pero hay fecha de inicio de fase, usar esa
  if (props.lastPhaseEndDate) {
    const phaseDate = new Date(props.lastPhaseEndDate)
    phaseDate.setDate(phaseDate.getDate() + 1)
    return phaseDate.toISOString().split('T')[0]
  }
  
  // Por defecto, usar hoy
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today.toISOString().split('T')[0]
})

const fetchLastTaskEndDateInPhase = async () => {
  try {
    const phases = await getPhasesByProjectId(props.projectId)
    const currentPhase = phases.find(p => p.id === props.phaseId)
    
    if (!currentPhase || !currentPhase.taskIds || currentPhase.taskIds.length === 0) {
      lastTaskEndDate.value = null
      return
    }
    
    // Obtener todas las tareas del proyecto
    const tasks = await getTasksByProjectId(props.projectId)
    
    // Filtrar las tareas que pertenecen a esta fase
    const phaseTasks = tasks.filter(task => currentPhase.taskIds.includes(task.id))
    
    if (phaseTasks.length === 0) {
      lastTaskEndDate.value = null
      return
    }
    
    // Encontrar la fecha de fin más reciente
    const latestEndDate = phaseTasks.reduce((latest, task) => {
      const taskEnd = new Date(task.endDate)
      return taskEnd > new Date(latest) ? task.endDate : latest
    }, phaseTasks[0].endDate)
    
    lastTaskEndDate.value = latestEndDate
  } catch (err) {
    console.error('Error obteniendo la última fecha de tarea:', err)
    lastTaskEndDate.value = null
  }
}

onMounted(async () => {
  try {
    const [prioritiesResp, usersResp] = await Promise.all([
      getAllPriorities(),
      getAllUsers(),
      fetchLastTaskEndDateInPhase()
    ]);

    priorities.value = Array.isArray(prioritiesResp) ? prioritiesResp : [];

    let allUsers = [];
    if (usersResp && Array.isArray(usersResp.content)) {
      allUsers = usersResp.content;
    } else if (Array.isArray(usersResp)) {
      allUsers = usersResp;
    } else {
      console.error("La respuesta de la API de usuarios no tiene el formato esperado:", usersResp);
    }
    
    collaborators.value = allUsers.filter(user => user.roleName === 'Colaborador');

  } catch (err) {
    console.error('Error cargando datos iniciales para el formulario de tareas:', err);
    generalError.value = 'No se pudieron cargar los datos necesarios (prioridades/usuarios).';
  }
});

const validateTitle = () => {
  errors.value.title = !form.value.title.trim() ? 'El título es requerido' : form.value.title.length < 5 ? 'El título debe tener al menos 5 caracteres' : ''
}

const validateDescription = () => {
  errors.value.description = !form.value.description.trim() ? 'La descripción es requerida' : form.value.description.length < 10 ? 'La descripción debe tener al menos 10 caracteres' : ''
}

const validateStartDate = () => {
  if (!form.value.startDate) {
    errors.value.startDate = 'La fecha de inicio es requerida';
    return;
  }
  
  const selected = new Date(form.value.startDate);
  const minDateValue = new Date(minDate.value);

  if (selected < minDateValue) {
    if (lastTaskEndDate.value) {
      errors.value.startDate = 'La fecha de inicio debe ser posterior a la última tarea de la fase';
    } else {
      errors.value.startDate = 'La fecha de inicio debe ser posterior al inicio de la fase';
    }
  } else if (selected > new Date(props.estimatedEndDate)) {
    errors.value.startDate = 'El inicio no puede ser posterior a la fecha fin del proyecto';
  } else {
    errors.value.startDate = '';
  }
}

const validateEndDate = () => {
  if (!form.value.endDate) {
    errors.value.endDate = 'La fecha límite es requerida'
    return
  }

  const selected = new Date(form.value.endDate)
  const startDate = new Date(form.value.startDate)

  if (form.value.startDate && selected < startDate) {
      errors.value.endDate = 'La fecha fin no puede ser anterior a la fecha de inicio';
  } else if (selected > new Date(props.estimatedEndDate)) {
    errors.value.endDate = 'La fecha no debe ser posterior a la fecha estimada de fin del proyecto'
  } else {
    errors.value.endDate = ''
  }
}

const validatePriority = () => {
  errors.value.priority = !form.value.priorityId ? 'Debe seleccionar una prioridad' : ''
}

const validateAssignedUser = () => {
  errors.value.assignedUserId = !form.value.assignedUserId ? 'Debe asignar un colaborador' : ''
}

const isFormValid = computed(() => {
  return (
    form.value.title.trim() &&
    form.value.description.trim() &&
    form.value.startDate &&
    form.value.endDate &&
    form.value.priorityId &&
    form.value.assignedUserId &&
    !Object.values(errors.value).some(e => e)
  )
})

const resetForm = () => {
  form.value = { title: '', description: '', startDate: '', endDate: '', priorityId: '', assignedUserId: '' }
  errors.value = { title: '', description: '', startDate: '', endDate: '', priority: '', assignedUserId: '' }
  generalError.value = ''
}

const onCancel = () => {
  resetForm()
  emit('close', { created: false, newTask: null })
}

/**
 * Actualiza la fase: agrega el ID de la nueva tarea y actualiza la fecha de fin si es necesario
 * @param {number} phaseId - ID de la fase a actualizar
 * @param {number} taskId - ID de la tarea a asociar
 * @param {string} taskEndDate - Fecha de fin de la tarea recién creada
 */
const updatePhaseWithNewTask = async (phaseId, taskId, taskEndDate) => {
  try {
    console.log('🔄 Iniciando actualización de fase...', { phaseId, taskId, taskEndDate })
    
    // Obtener las fases actuales del proyecto
    const phases = await getPhasesByProjectId(props.projectId)
    console.log('📋 Fases obtenidas:', phases.length)
    
    // Encontrar la fase específica
    const currentPhase = phases.find(p => p.id === phaseId)
    
    if (!currentPhase) {
      console.error('❌ No se encontró la fase para actualizar')
      throw new Error('Fase no encontrada')
    }
    
    console.log('📌 Fase actual:', {
      id: currentPhase.id,
      name: currentPhase.name,
      taskIds: currentPhase.taskIds || [],
      taskCount: (currentPhase.taskIds || []).length,
      endDate: currentPhase.endDate
    })
    
    // Agregar el ID de la nueva tarea a la lista de taskIds
    const updatedTaskIds = [...(currentPhase.taskIds || []), taskId]
    console.log('✅ TaskIds actualizados:', updatedTaskIds)
    
    // Comparar fechas para ver si necesitamos actualizar la fecha de fin
    const newTaskEndDate = new Date(taskEndDate)
    const currentPhaseEndDate = new Date(currentPhase.endDate)
    
    let newEndDate = currentPhase.endDate
    let dateWasUpdated = false
    
    if (newTaskEndDate > currentPhaseEndDate) {
      newEndDate = taskEndDate
      dateWasUpdated = true
      console.log('📅 Fecha de fase actualizada:', { old: currentPhase.endDate, new: newEndDate })
    }
    
    // IMPORTANTE: Incluir TODOS los campos necesarios en el payload
    const updatePayload = {
      name: currentPhase.name,
      startDate: currentPhase.startDate,
      endDate: newEndDate,
      amount: currentPhase.amount,
      taskIds: updatedTaskIds
    }
    
    console.log('📤 Enviando payload de actualización:', updatePayload)
    
    const updatedPhase = await updatePhase(phaseId, updatePayload)
    
    console.log('✅ Fase actualizada exitosamente:', {
      id: updatedPhase.id,
      taskIds: updatedPhase.taskIds,
      taskCount: updatedPhase.taskIds?.length || 0
    })
    
    return dateWasUpdated
  } catch (err) {
    console.error('❌ Error al actualizar la fase con la nueva tarea:', err)
    console.error('📋 Detalles del error:', err.response?.data)
    throw err
  }
}

const onSubmit = async () => {
  validateTitle()
  validateDescription()
  validateStartDate()
  validateEndDate()
  validatePriority()
  validateAssignedUser()

  if (!isFormValid.value) {
    generalError.value = 'Por favor corrige los errores antes de continuar'
    return
  }

  submitting.value = true
  generalError.value = ''

  try {
    // 1. Crear la tarea
    console.log('🚀 Creando tarea con payload:', {
      title: form.value.title,
      projectId: props.projectId,
      phaseId: props.phaseId,
      startDate: form.value.startDate,
      endDate: form.value.endDate
    })
    
    const payload = {
      ...form.value,
      projectId: props.projectId,
    }
    
    const newTask = await createTask(payload)
    console.log('✅ Tarea creada exitosamente con ID:', newTask.id)
    
    // 2. Actualizar la fase: agregar la tarea y actualizar fecha de fin si es necesario
    console.log('🔄 Actualizando fase con la nueva tarea...')
    const dateWasUpdated = await updatePhaseWithNewTask(
      props.phaseId, 
      newTask.id, 
      form.value.endDate
    )
    
    // Mostrar notificación apropiada
    if (dateWasUpdated) {
      notify.show('¡Tarea creada y fecha de la fase actualizada con éxito!')
    } else {
      notify.show('¡Tarea creada con éxito y asociada a la fase!')
    }
    
    resetForm()
    emit('close', { created: true, newTask })
  } catch (err) {
    console.error('❌ Error al crear la tarea:', err)
    
    // Mostrar el mensaje de error específico del backend si está disponible
    if (err.response?.data?.message) {
      generalError.value = err.response.data.message
    } else if (err.response?.data?.error) {
      generalError.value = err.response.data.error
    } else {
      generalError.value = 'Ocurrió un error al crear la tarea.'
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

/* Campo de fecha */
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

.company-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}

/* Responsive */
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
