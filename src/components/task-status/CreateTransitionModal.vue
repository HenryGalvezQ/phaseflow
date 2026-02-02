<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-container">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h2 class="modal-title">Crear nueva transición</h2>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="form-section">
            <!-- Estado Origen -->
            <div class="form-group">
              <label class="form-label">Estado Origen</label>
              <select v-model="formData.fromStatusId" class="form-select">
                <option :value="null" disabled>Seleccionar estado origen</option>
                <option
                  v-for="status in statuses"
                  :key="status.id"
                  :value="status.id"
                >
                  {{ status.name }}
                </option>
              </select>
            </div>

            <!-- Estado Destino -->
            <div class="form-group">
              <label class="form-label">Estado Destino</label>
              <select v-model="formData.toStatusId" class="form-select">
                <option :value="null" disabled>Seleccionar estado destino</option>
                <option
                  v-for="status in availableToStatuses"
                  :key="status.id"
                  :value="status.id"
                >
                  {{ status.name }}
                </option>
              </select>
            </div>

            <!-- Rol -->
            <div class="form-group">
              <label class="form-label">Rol Permitido</label>
              <select v-model="formData.roleId" class="form-select">
                <option :value="null" disabled>Seleccionar rol</option>
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>

            <!-- Preview -->
            <div v-if="canShowPreview" class="transition-preview">
              <span class="preview-label">Vista previa:</span>
              <div class="preview-flow">
                <span class="preview-badge from">{{ selectedFromName }}</span>
                <span class="preview-arrow">→</span>
                <span class="preview-badge to">{{ selectedToName }}</span>
                <span class="preview-role">({{ selectedRoleName }})</span>
              </div>
            </div>
          </div>

          <!-- Logo -->
          <div class="logo-container">
            <img :src="logoSigepro" alt="Innovaciencia Perú" class="logo-img">
            <p class="logo-text">Innovaciencia Perú</p>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button
            class="btn btn-primary"
            @click="submit"
            :disabled="!isFormValid || isSubmitting"
          >
            {{ isSubmitting ? 'Guardando...' : 'Crear Transición' }}
          </button>
          <button
            class="btn btn-secondary"
            @click="cancel"
            :disabled="isSubmitting"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { createTransition } from '@/services/taskStatusTransitionService'
import logoSigepro from '@/assets/images/logo-sigepro.png'

const props = defineProps({
  statuses: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'created'])

const formData = ref({
  fromStatusId: null,
  toStatusId: null,
  roleId: null
})

// Roles fijos
const roles = [
  { id: 1, name: 'Admin' },
  { id: 2, name: 'Colaborador' }
]

const isSubmitting = ref(false)

// Computed
const availableToStatuses = computed(() => {
  return props.statuses.filter(s => s.id !== formData.value.fromStatusId)
})

const isFormValid = computed(() => {
  return (
    formData.value.fromStatusId !== null &&
    formData.value.toStatusId !== null &&
    formData.value.roleId !== null
  )
})

const canShowPreview = computed(() => {
  return formData.value.fromStatusId && formData.value.toStatusId
})

const selectedFromName = computed(() => {
  const status = props.statuses.find(s => s.id === formData.value.fromStatusId)
  return status?.name || ''
})

const selectedToName = computed(() => {
  const status = props.statuses.find(s => s.id === formData.value.toStatusId)
  return status?.name || ''
})

const selectedRoleName = computed(() => {
  const role = roles.find(r => r.id === formData.value.roleId)
  return role?.name || ''
})

// Methods
async function submit() {
  if (!isFormValid.value || isSubmitting.value) return

  try {
    isSubmitting.value = true
    await createTransition({
      fromStatusId: formData.value.fromStatusId,
      toStatusId: formData.value.toStatusId,
      roleId: formData.value.roleId
    })
    alert('Transición creada correctamente')
    emit('created')
  } catch (error) {
    console.error('Error al crear transición:', error)
    alert(error?.response?.data?.message || 'Error al crear la transición')
  } finally {
    isSubmitting.value = false
  }
}

function cancel() {
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  width: 90%;
  max-width: 800px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.modal-content {
  border: 3px solid #4a90e2;
  border-radius: 8px;
  overflow: hidden;
}

.modal-header {
  background-color: #d9d9d9;
  padding: 1.5rem 2rem;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 400;
  color: #000;
  margin: 0;
}

.modal-body {
  padding: 2rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  background-color: #d9d9d9;
  align-items: start;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.95rem;
  color: #333;
  font-weight: 500;
}

.form-select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  background: white;
  cursor: pointer;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.form-select:focus {
  outline: none;
  border-color: #4a90e2;
}

/* Preview */
.transition-preview {
  margin-top: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px dashed #4a90e2;
}

.preview-label {
  font-size: 0.85rem;
  color: #666;
  display: block;
  margin-bottom: 0.75rem;
}

.preview-flow {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.preview-badge {
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.preview-badge.from {
  background-color: #fef3c7;
  color: #92400e;
}

.preview-badge.to {
  background-color: #d1fae5;
  color: #065f46;
}

.preview-arrow {
  font-size: 1.25rem;
  color: #4a90e2;
  font-weight: bold;
}

.preview-role {
  font-size: 0.85rem;
  color: #6366f1;
  font-weight: 500;
}

.logo-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
}

.logo-img {
  width: 180px;
  height: 180px;
  object-fit: contain;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: #000;
  margin: 0;
  text-align: center;
}

.modal-footer {
  background-color: #d9d9d9;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn {
  padding: 0.625rem 2rem;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background-color: #4a90e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #357abd;
}

.btn-primary:disabled {
  background-color: #a0c4e8;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: white;
  color: #333;
  border: 1px solid #ccc;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #f5f5f5;
}

@media (max-width: 768px) {
  .modal-body {
    grid-template-columns: 1fr;
  }

  .modal-container {
    width: 95%;
    margin: 1rem;
  }
  
  .logo-container {
    order: -1;
  }
}
</style>