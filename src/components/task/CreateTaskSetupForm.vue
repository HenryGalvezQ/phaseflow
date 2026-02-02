<!-- src/components/task/CreateTaskSetupForm.vue -->
<template>
  <div class="add-task-section mb-4">
    <div class="task-buttons-container">
      <button 
        type="button"
        @click="addAdditionalTask"
        class="btn-add-task"
        :disabled="submitting"
      >
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        <span class="btn-text">Añadir Tarea</span>
      </button>
      <button 
        type="button"
        @click="$emit('remove-last-task')"
        class="btn-remove-task"
        :disabled="submitting || !canRemoveTask"
      >
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>
        <span class="btn-text">Quitar Última Tarea</span>
      </button>
    </div>
    <p class="text-sm text-gray-500 mt-2 text-center">
      Configurando tarea {{ taskIndex + 1 }} de {{ totalTasks }} planificadas.
    </p>
  </div>

  <div class="task-form-container">
    <div class="task-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-semibold text-gray-800">
            Configurar Tarea {{ taskIndex + 1 }}
          </h3>
          <p class="text-sm text-gray-600 mt-1">
            Complete los detalles para la tarea {{ taskIndex + 1 }} de {{ totalTasks }}
          </p>
        </div>
        <div class="task-counter">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {{ taskIndex + 1 }} / {{ totalTasks }}
          </span>
        </div>
      </div>
    </div>

    <form @submit.prevent="onSubmit" class="task-form">
      <div class="form-grid">
        <div class="form-group col-span-2">
          <label class="form-label">Título de la tarea *</label>
          <input 
            v-model="form.title" 
            type="text" 
            class="form-input" 
            maxlength="100"
            :class="{ 'error': errors.title }" 
            @blur="validateTitle"
            placeholder="Ingrese el título de la tarea"
          />
          <div class="form-meta">
            <span class="char-count">{{ form.title.length }}/100</span>
          </div>
          <p v-if="errors.title" class="error-message">{{ errors.title }}</p>
        </div>

        <div class="form-group col-span-2">
          <label class="form-label">Descripción *</label>
          <textarea 
            v-model="form.description" 
            class="form-textarea" 
            maxlength="500"
            :class="{ 'error': errors.description }" 
            @blur="validateDescription"
            placeholder="Describa los detalles de la tarea"
          ></textarea>
          <div class="form-meta">
            <span class="char-count">{{ form.description.length }}/500</span>
          </div>
          <p v-if="errors.description" class="error-message">{{ errors.description }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Fecha de inicio *</label>
          <input 
            v-model="form.startDate" 
            type="date" 
            class="form-input"
            :min="minDateForPicker" :max="estimatedEndDate"
            :class="{ 'error': errors.startDate }" 
            @blur="validateStartDate" 
          />
          <p v-if="errors.startDate" class="error-message">{{ errors.startDate }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Fecha límite *</label>
          <input 
            v-model="form.endDate" 
            type="date" 
            class="form-input"
            :min="minEndDateForPicker" :max="estimatedEndDate"
            :class="{ 'error': errors.endDate }" 
            @blur="validateEndDate" 
          />
          <p v-if="errors.endDate" class="error-message">{{ errors.endDate }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Prioridad *</label>
          <select 
            v-model="form.priorityId" 
            class="form-select"
            :class="{ 'error': errors.priority }" 
            @blur="validatePriority"
          >
            <option disabled value="">Selecciona una prioridad</option>
            <option v-for="p in priorities" :key="p.id" :value="p.id">
              {{ p.name }}
            </option>
          </select>
          <p v-if="errors.priority" class="error-message">{{ errors.priority }}</p>
        </div>

        <div class="form-group">
          <label class="form-label">Asignar a *</label>
          <select 
            v-model="form.assignedUserId" 
            class="form-select"
            :class="{ 'error': errors.assignedUserId }" 
            @blur="validateAssignedUser"
          >
            <option disabled value="">Selecciona un colaborador</option>
            <option v-for="user in collaborators" :key="user.id" :value="user.id">
              {{ user.firstName }} {{ user.lastName }}
            </option>
          </select>
          <p v-if="errors.assignedUserId" class="error-message">{{ errors.assignedUserId }}</p>
        </div>
      </div>

      <div v-if="generalError" class="general-error">
        <div class="error-alert">
          <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span>{{ generalError }}</span>
        </div>
      </div>

      <div class="form-actions-multiple">
        <button 
          type="button" 
          @click="$emit('go-back')" 
          class="btn-secondary" 
          :disabled="submitting || taskIndex === 0">
          <span class="btn-text">Atrás</span>
        </button>

        <div class="main-actions">
          <button 
            type="submit" 
            class="btn-primary" 
            :disabled="submitting || !isFormValid"
            :class="{ 'loading': submitting }"
          >
            <svg v-if="submitting" class="loading-spinner" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span v-if="!submitting" class="btn-text">
              {{ taskIndex + 1 >= totalTasks ? 'Continuar a Fases de Pago' : 'Crear Tarea y Continuar' }}
            </span>
            <span v-else class="btn-text">
              Creando Tarea...
            </span>
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { createTask, getAllPriorities } from '@/services/taskService'
import { getAllUsers } from '@/services/clientService'
import { useNotificationStore } from '@/store/notifications'
import { updateProjectTaskCount } from '@/services/projectService'

const props = defineProps({
  projectId: { type: Number, required: true },
  estimatedEndDate: { type: String, required: true },
  taskIndex: { type: Number, required: true },
  totalTasks: { type: Number, required: true },
  projectStartDate: { type: String, required: true },
  previousTaskEndDate: { type: String, default: null },
  canRemoveTask: { type: Boolean, default: false }
})
const emit = defineEmits(['task-created', 'task-added', 'go-back', 'remove-last-task']);

const notify = useNotificationStore()

const form = ref({
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  priorityId: '',
  assignedUserId: '',
})
const errors = ref({
  title: '', description: '', startDate: '', endDate: '', priority: '', assignedUserId: ''
})
const priorities = ref([])
const collaborators = ref([])
const submitting = ref(false)
const generalError = ref('')

const minDateForPicker = computed(() => {
  if (props.taskIndex > 0 && props.previousTaskEndDate) {
    const prevEndDate = new Date(props.previousTaskEndDate);
    prevEndDate.setDate(prevEndDate.getDate() + 1);
    return prevEndDate.toISOString().split('T')[0];
  }
  return props.projectStartDate;
});

const minEndDateForPicker = computed(() => {
    return form.value.startDate || minDateForPicker.value;
});

onMounted(async () => {
  try {
    const [prioritiesResp, usersResp] = await Promise.all([
      getAllPriorities(),
      getAllUsers(),
    ])
    priorities.value = prioritiesResp || []
    collaborators.value = (usersResp.content || usersResp || []).filter(
      u => u.roleName?.toLowerCase() === 'colaborador'
    )
    console.log('Colaboradores filtrados:', collaborators.value)

  } catch (err) {
    console.error('Error al cargar datos iniciales:', err)
    generalError.value = 'No se pudieron cargar prioridades o usuarios'
  }
})

const validateTitle = () => {
  const t = form.value.title.trim()
  errors.value.title = !t ? 'El título es requerido' : t.length < 5 ? 'Mínimo 5 caracteres' : ''
}
const validateDescription = () => {
  const d = form.value.description.trim()
  errors.value.description = !d ? 'La descripción es requerida' : d.length < 10 ? 'Mínimo 10 caracteres' : ''
}

const validateStartDate = () => {
  const sd = form.value.startDate
  const minDate = new Date(minDateForPicker.value);
  minDate.setUTCHours(0,0,0,0);
  
  const start = new Date(sd);
  start.setUTCHours(0,0,0,0);
  
  const endProject = new Date(props.estimatedEndDate);
  endProject.setUTCHours(0,0,0,0);

  if (!sd) {
    errors.value.startDate = 'La fecha de inicio es requerida';
  } else if (start < minDate) {
    errors.value.startDate = `La fecha no puede ser anterior al ${minDate.toLocaleDateString()}`;
  } else if (start > endProject) {
    errors.value.startDate = 'No puede ser posterior a la fecha límite del proyecto';
  } else {
    errors.value.startDate = '';
  }
  
  if (form.value.endDate) {
    validateEndDate();
  }
}

const validateEndDate = () => {
  const ed = form.value.endDate
  const start = new Date(form.value.startDate);
  start.setUTCHours(0,0,0,0);

  const end = new Date(ed);
  end.setUTCHours(0,0,0,0);
  
  const max = new Date(props.estimatedEndDate);
  max.setUTCHours(0,0,0,0);

  if (!ed) {
    errors.value.endDate = 'La fecha fin es requerida';
  } else if (form.value.startDate && end < start) {
    errors.value.endDate = 'No puede ser anterior a la fecha de inicio';
  } else if (end > max) {
    errors.value.endDate = 'No puede exceder la fecha estimada del proyecto';
  } else {
    errors.value.endDate = '';
  }
}

const validatePriority = () => {
  errors.value.priority = !form.value.priorityId ? 'Seleccione una prioridad' : ''
}
const validateAssignedUser = () => {
  errors.value.assignedUserId = !form.value.assignedUserId ? 'Debe asignar un colaborador' : ''
}

const isFormValid = computed(() => {
  return (
    form.value.title && form.value.description && form.value.startDate && form.value.endDate &&
    form.value.priorityId && form.value.assignedUserId &&
    Object.values(errors.value).every(e => !e)
  )
})

const resetForm = () => {
  form.value = { title: '', description: '', startDate: '', endDate: '', priorityId: '', assignedUserId: '' }
  errors.value = { title: '', description: '', startDate: '', endDate: '', priority: '', assignedUserId: '' }
  generalError.value = ''
}

const addAdditionalTask = async () => {
  try {
    const newTaskCount = props.totalTasks + 1
    await updateProjectTaskCount(props.projectId, newTaskCount)
    emit('task-added', { newTaskCount })
    notify.show('Tarea adicional agregada', 'success')
  } catch (err) {
    console.error('Error al agregar tarea:', err)
    generalError.value = 'No se pudo agregar la tarea adicional'
  }
}

const onSubmit = async () => {
  validateTitle(); validateDescription(); validateStartDate(); validateEndDate(); validatePriority(); validateAssignedUser()
  if (!isFormValid.value) return generalError.value = 'Corrige los errores antes de continuar'
  
  submitting.value = true
  generalError.value = ''
  
  try {
    const payload = { ...form.value, projectId: props.projectId }
    const newTask = await createTask(payload)
    notify.show('Tarea creada con éxito')
    resetForm()
    emit('task-created', { created: true, newTask })
  } catch (err) {
    generalError.value = err.response?.data?.message || 'Ocurrió un error al crear la tarea'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* Base Styles */
.form-actions-multiple {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.main-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-secondary {
  background-color: #e5e7eb;
  color: #374151;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #d1d5db;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-cancel {
  background-color: #f3f4f6;
  color: #4b5563;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-cancel:hover {
  background-color: #e5e7eb;
}

.form-input:disabled,
.form-select:disabled,
.form-textarea:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
  color: #6b7280;
  border-color: #d1d5db;
}

.task-form-container {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  width: 100%;
  box-sizing: border-box;
}

.task-header {
  border-bottom: 2px solid rgba(255, 255, 255, 0.3);
  padding-bottom: 1.5rem;
  margin-bottom: 2rem;
}

.task-header h3 {
  color: #1f2937;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.task-header p {
  color: #6b7280;
  font-size: 0.875rem;
}

.task-counter {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  padding: 0.75rem 1rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.task-counter span {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.task-form {
  margin-top: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.col-span-2 {
  grid-column: span 2;
}

.form-label {
  font-weight: 600;
  color: #1f2937;
  font-size: 1rem;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #d1d5db;
  border-radius: 8px;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
  min-height: 44px;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #9ca3af;
  font-style: italic;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px rgba(0, 0, 0, 0.07);
  transform: translateY(-1px);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
  font-family: inherit;
  line-height: 1.5;
}

.form-select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.75rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
  appearance: none;
}

.form-input.error,
.form-select.error,
.form-textarea.error {
  border-color: #ef4444;
  background-color: #fef2f2;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.form-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.25rem;
}

.char-count {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
}

.error-message {
  color: #dc2626;
  font-size: 0.875rem;
  font-weight: 500;
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-wrap: wrap;
}

.error-message::before {
  content: "⚠";
  color: #dc2626;
  font-size: 0.875rem;
}

.general-error {
  margin-bottom: 1.5rem;
}

.error-alert {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border: 2px solid #fecaca;
  border-radius: 12px;
  color: #dc2626;
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 4px 6px rgba(239, 68, 68, 0.1);
  flex-wrap: wrap;
}

.error-icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 1.5rem;
  border-top: 2px solid rgba(255, 255, 255, 0.3);
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
  color: white;
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 200px;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  min-height: 44px;
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #374151 0%, #4b5563 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
}

.btn-primary:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(107, 114, 128, 0.5), 0 8px 25px rgba(0, 0, 0, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  background: #9ca3af;
}

.btn-primary.loading {
  cursor: wait;
  background: linear-gradient(135deg, #6b7280 0%, #9ca3af 100%);
}

.loading-spinner {
  width: 1rem;
  height: 1rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.add-task-section {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.1) 100%);
  border: 2px solid rgba(59, 130, 246, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  backdrop-filter: blur(5px);
  width: 100%;
  box-sizing: border-box;
}

.task-buttons-container {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}

.btn-add-task,
.btn-remove-task {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid;
  background: white;
  min-height: 44px;
  flex: 1 1 auto;
  justify-content: center;
}

.btn-add-task {
  border-color: #3b82f6;
  color: #3b82f6;
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
}

.btn-add-task:hover:not(:disabled) {
  background: #3b82f6;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.btn-remove-task {
  border-color: #ef4444;
  color: #ef4444;
  box-shadow: 0 2px 4px rgba(239, 68, 68, 0.1);
}

.btn-remove-task:hover:not(:disabled) {
  background: #ef4444;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.btn-add-task:disabled,
.btn-remove-task:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn-add-task svg,
.btn-remove-task svg {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.form-label::after {
  content: " *";
  color: #dc2626;
  font-weight: 700;
}

.required {
  color: #dc2626;
  font-weight: 700;
}

/* Animaciones */
.form-group {
  animation: slideInUp 0.3s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.task-form-container {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.form-input:hover,
.form-select:hover,
.form-textarea:hover {
  border-color: #9ca3af;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* ========== RESPONSIVE BREAKPOINTS ========== */

/* Tablets (768px - 1024px) */
@media (max-width: 1024px) {
  .task-form-container {
    padding: 1.75rem;
  }
  
  .btn-primary {
    min-width: 180px;
    padding: 0.75rem 1.5rem;
  }
}

/* Mobile Large (481px - 768px) */
@media (max-width: 768px) {
  .task-form-container {
    padding: 1.5rem;
    margin: 0.5rem;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }
  
  .col-span-2 {
    grid-column: span 1;
  }
  
  .task-header .flex {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .task-counter {
    width: 100%;
    display: flex;
    justify-content: center;
  }
  
  .form-actions-multiple {
    flex-direction: column;
    gap: 1rem;
  }
  
  .main-actions {
    width: 100%;
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-secondary {
    width: 100%;
    min-width: auto;
  }
  
  .add-task-section {
    margin: 0.5rem;
    padding: 1.25rem;
  }
  
  .task-buttons-container {
    flex-direction: column;
    gap: 0.75rem;
  }
  
  .btn-add-task,
  .btn-remove-task {
    width: 100%;
    min-width: auto;
  }
}

/* Mobile Small (< 480px) */
@media (max-width: 480px) {
  .task-form-container {
    padding: 1rem;
    margin: 0.25rem;
    border-radius: 8px;
  }
  
  .task-header {
    padding-bottom: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .task-header h3 {
    font-size: 1.25rem;
  }
  
  .task-header p {
    font-size: 0.8125rem;
  }
  
  .form-grid {
    gap: 1rem;
  }
  
  .form-label {
    font-size: 0.875rem;
  }
  
  .form-input,
  .form-select,
  .form-textarea {
    font-size: 0.875rem;
    padding: 0.625rem 0.875rem;
  }
  
  .form-textarea {
    min-height: 80px;
  }
  
  .char-count {
    font-size: 0.6875rem;
  }
  
  .error-message {
    font-size: 0.8125rem;
  }
  
  .btn-primary,
  .btn-secondary,
  .btn-add-task,
  .btn-remove-task {
    padding: 0.75rem 1rem;
    font-size: 0.8125rem;
  }
  
  .btn-primary {
    text-transform: none;
    letter-spacing: normal;
  }
  
  .btn-text {
    text-align: center;
    line-height: 1.3;
  }
  
  .add-task-section {
    padding: 1rem;
    margin: 0.25rem;
  }
  
  .add-task-section p {
    font-size: 0.8125rem;
  }
  
  .task-counter {
    padding: 0.5rem 0.75rem;
  }
  
  .task-counter span {
    font-size: 0.8125rem;
    padding: 0.5rem 0.75rem;
  }
  
  .error-alert {
    padding: 0.875rem;
    font-size: 0.8125rem;
    gap: 0.5rem;
  }
  
  .error-icon {
    width: 1rem;
    height: 1rem;
  }
  
  .loading-spinner {
    width: 0.875rem;
    height: 0.875rem;
  }
}

/* Extra Small Mobile (< 360px) */
@media (max-width: 360px) {
  .task-form-container {
    padding: 0.75rem;
  }
  
  .task-header h3 {
    font-size: 1.125rem;
  }
  
  .form-input,
  .form-select,
  .form-textarea {
    font-size: 0.8125rem;
    padding: 0.5rem 0.75rem;
  }
  
  .btn-primary,
  .btn-secondary,
  .btn-add-task,
  .btn-remove-task {
    padding: 0.625rem 0.875rem;
    font-size: 0.75rem;
  }
  
  .add-task-section {
    padding: 0.75rem;
  }
}

/* Landscape Mobile */
@media (max-height: 500px) and (orientation: landscape) {
  .task-form-container {
    padding: 1rem;
  }
  
  .task-header {
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
  }
  
  .form-grid {
    gap: 0.875rem;
  }
  
  .form-textarea {
    min-height: 60px;
  }
  
  .add-task-section {
    padding: 0.875rem;
    margin-bottom: 1rem;
  }
}

/* Print Styles */
@media print {
  .task-form-container {
    box-shadow: none;
    background: white;
    padding: 1rem;
  }
  
  .btn-add-task,
  .btn-remove-task,
  .btn-primary,
  .btn-secondary {
    display: none;
  }
  
  .add-task-section {
    display: none;
  }
  
  .form-actions-multiple {
    display: none;
  }
}
</style>