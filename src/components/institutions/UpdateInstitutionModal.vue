<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-container">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h2 class="modal-title">Actualizar institución</h2>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="modal-body">
          <div class="loading-state">
            Cargando datos de la institución...
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="modal-body">
          <div class="error-state">
            {{ error }}
          </div>
        </div>

        <!-- Body -->
        <div v-else class="modal-body">
          <div class="form-group">
            <label class="form-label">
              Ingresar nombre de la institución:
            </label>
            <input
              v-model="institutionName"
              type="text"
              class="form-input"
              placeholder="Ingresar nombre de Institución"
              @keyup.enter="submit"
              ref="inputRef"
            />
          </div>

          <!-- Logo -->
          <div class="logo-container">
            <img :src="logoSigepro" alt="" class="logo-img">
            <p class="logo-text">Innovaciencia Perú</p>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <button
            class="btn btn-primary"
            @click="submit"
            :disabled="!institutionName.trim() || loading || updating"
          >
            {{ updating ? 'Actualizando...' : 'Aceptar' }}
          </button>
          <button
            class="btn btn-secondary"
            @click="cancel"
            :disabled="updating"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getInstitutionById, updateInstitution } from '@/services/institutionService'
import logoSigepro from '@/assets/images/logo-sigepro.png'

const props = defineProps({
  institutionId: {
    type: [Number, String],
    required: true
  }
})

const emit = defineEmits(['close', 'updateInstitution'])

const institutionName = ref('')
const inputRef = ref(null)
const loading = ref(false)
const updating = ref(false)
const error = ref(null)

onMounted(async () => {
  await fetchInstitution()
  inputRef.value?.focus()
})

async function fetchInstitution() {
  loading.value = true
  error.value = null

  try {
    const response = await getInstitutionById(props.institutionId)
    institutionName.value = response.data.name || ''
  } catch (err) {
    console.error('Error fetching institution:', err)
    error.value = 'Error al cargar los datos de la institución'
  } finally {
    loading.value = false
  }
}

async function submit() {
  if (!institutionName.value.trim() || updating.value) {
    return
  }

  updating.value = true

  try {
    const payload = {
      name: institutionName.value.trim()
    }

    await updateInstitution(props.institutionId, payload)
    emit('updateInstitution', { id: props.institutionId, ...payload })
    emit('close')

  } catch (err) {
    console.error('Error updating institution:', err)
    error.value = 'Error al actualizar la institución'
  } finally {
    updating.value = false
  }
}

function cancel() {
  if (!updating.value) {
    emit('close')
  }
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
}

.loading-state,
.error-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 2rem;
  font-size: 1rem;
}

.error-state {
  color: #e74c3c;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.form-label {
  font-size: 0.95rem;
  color: #333;
  font-weight: 500;
}

.form-input {
  padding: 0.75rem 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  background: white;
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.form-input::placeholder {
  color: #999;
}

.logo-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.logo-img {
  width: 200px;
  aspect-ratio: 1 / 1;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: #000;
  margin: 0;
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

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .modal-body {
    grid-template-columns: 1fr;
  }

  .modal-container {
    width: 95%;
    margin: 1rem;
  }
}
</style>
