<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-container">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h2 class="modal-title">Editar estado</h2>
        </div>

        <!-- Body -->
        <div class="modal-body">
          <div class="form-section">
            <div class="form-group">
              <label class="form-label">
                Nombre del estado
              </label>
              <input
                v-model="formData.name"
                type="text"
                class="form-input"
                placeholder="Ingresar estado"
                @keyup.enter="submit"
                ref="inputRef"
              />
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
            :disabled="!formData.name.trim() || isSubmitting"
          >
            {{ isSubmitting ? 'Guardando...' : 'Aceptar' }}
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
import { ref, onMounted } from 'vue'
import { updateTaskStatus } from '@/services/taskStatusService'
import logoSigepro from '@/assets/images/logo-sigepro.png'

const props = defineProps({
  status: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'updated'])

const formData = ref({
  name: ''
})

const isSubmitting = ref(false)
const inputRef = ref(null)

onMounted(() => {
  if (props.status) {
    formData.value.name = props.status.name
  }
  inputRef.value?.focus()
})

async function submit() {
  if (!formData.value.name.trim() || isSubmitting.value) {
    return
  }

  try {
    isSubmitting.value = true
    await updateTaskStatus(props.status.id, formData.value)
    alert('Estado actualizado correctamente')
    emit('updated')
  } catch (error) {
    console.error('Error al actualizar estado:', error)
    alert('Error al actualizar el estado')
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
  gap: 1.5rem;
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

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.95rem;
  background: white;
  transition: border-color 0.3s;
  box-sizing: border-box;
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

/* Responsive */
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