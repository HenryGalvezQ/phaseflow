<!-- src/components/task/UpdateTaskForm.vue -->
<template>
  <div v-if="visible" class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">

        <div class="form-section">
          <div class="form-header">
            <h3 class="form-title">Modificar Tarea</h3>
          </div>

          <form @submit.prevent="onSubmit" class="form-container">

            <div class="field-group">
              <label for="title" class="field-label">
                Título de la tarea: <span class="required">*</span>
              </label>
              <input id="title" type="text" v-model="form.title" class="field-input"
                placeholder="Escribe el título de la tarea" maxlength="100" :class="{ 'field-error': errors.title }"
                @blur="validateTitle" />
              <div v-if="errors.title" class="field-error-message">
                {{ errors.title }}
              </div>
            </div>

            <div class="field-group">
              <label for="description" class="field-label">
                Descripción de la tarea: <span class="required">*</span>
              </label>
              <textarea id="description" v-model="form.description" rows="3"
                placeholder="Añade una descripción para la tarea" class="field-textarea"
                :class="{ 'field-error': errors.description }" @blur="validateDescription"
                maxlength="500"></textarea>
              <div v-if="errors.description" class="field-error-message">
                {{ errors.description }}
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
                <label for="priorityId" class="field-label">
                  Prioridad <span class="required">*</span>
                </label>
                <div class="select-wrapper">
                  <select id="priorityId" v-model="form.priorityId" class="field-select"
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
                  Actualizando...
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
import { ref, watch, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/store/notifications'
import { updateTask, getAllPriorities } from '@/services/taskService'
import { getAllUsers } from '@/services/clientService'

const props = defineProps({
  visible: { type: Boolean, required: true },
  task: { type: Object, required: true },
  estimatedEndDate: { type: String, required: true }
})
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
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today.toISOString().split('T')[0]
})

watch(() => props.task, (newTask) => {
  if (newTask) {
    form.value.title = newTask.title || ''
    form.value.description = newTask.description || ''
    form.value.startDate = newTask.startDate || ''
    form.value.endDate = newTask.endDate || ''
    form.value.priorityId = newTask.priority?.id || ''
    form.value.assignedUserId = newTask.user?.id || ''
    errors.value = { title: '', description: '', startDate: '', endDate: '', priority: '', assignedUserId: '' }
    generalError.value = ''
  }
}, { immediate: true, deep: true })

onMounted(async () => {
  try {
    const [prioritiesResp, usersResp] = await Promise.all([
        getAllPriorities(),
        getAllUsers()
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

    // AQUÍ ESTÁ LA MODIFICACIÓN: Se filtra la lista de usuarios.
    collaborators.value = allUsers.filter(user => user.roleName === 'Colaborador');

  } catch (err) {
    console.error('Error al cargar datos:', err)
    generalError.value = "No se pudieron cargar prioridades y/o colaboradores."
  }
})


const validateTitle = () => {
  const t = form.value.title?.trim() || ''
  errors.value.title = !t ? 'El título es requerido' : t.length < 5 ? 'Debe tener al menos 5 caracteres' : ''
}

const validateDescription = () => {
  const d = form.value.description?.trim() || ''
  errors.value.description = !d ? 'La descripción es requerida' : d.length < 10 ? 'Debe tener al menos 10 caracteres' : ''
}

const validateStartDate = () => {
    if (!form.value.startDate) {
        errors.value.startDate = 'La fecha de inicio es requerida';
        return;
    }
    const selected = new Date(form.value.startDate);
    const today = new Date(minDate.value);

    if (selected < today) {
        errors.value.startDate = 'La fecha de inicio no puede ser anterior a hoy';
    } else if (selected > new Date(props.estimatedEndDate)) {
        errors.value.startDate = 'El inicio no puede ser posterior a la fecha fin del proyecto';
    } else {
        errors.value.startDate = '';
    }
};

const validateEndDate = () => {
  if (!form.value.endDate) {
    errors.value.endDate = 'La fecha límite es requerida';
    return;
  }
  const selected = new Date(form.value.endDate);
  const startDate = new Date(form.value.startDate);

  if (form.value.startDate && selected < startDate) {
      errors.value.endDate = 'La fecha fin no puede ser anterior a la fecha de inicio';
  } else if (selected > new Date(props.estimatedEndDate)) {
    errors.value.endDate = 'No puede ser posterior al fin estimado del proyecto';
  } else {
    errors.value.endDate = '';
  }
};

const validatePriority = () => {
  errors.value.priority = !form.value.priorityId ? 'Debe seleccionar una prioridad' : '';
};

const validateAssignedUser = () => {
  errors.value.assignedUserId = !form.value.assignedUserId ? 'Debe asignar un colaborador' : '';
};


const isFormValid = computed(() =>
  form.value.title.trim() &&
  form.value.description.trim() &&
  form.value.startDate &&
  form.value.endDate &&
  form.value.priorityId &&
  form.value.assignedUserId &&
  !Object.values(errors.value).some(e => e)
)

const onCancel = () => {
  emit('close', { updated: false })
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
    const payload = {
      title: form.value.title.trim(),
      description: form.value.description.trim(),
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      priorityId: form.value.priorityId,
      assignedUserId: form.value.assignedUserId,
      projectId: props.task.projectId
    }

    const updatedTask = await updateTask(props.task.id, payload)
    notify.show('¡Tarea actualizada con éxito!', 'success')
    emit('close', { updated: true, updatedTask })
  } catch (err) {
    console.error('Error al actualizar la tarea:', err)
    generalError.value = err.response?.data?.message || 'Ocurrió un error al actualizar la tarea.'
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
