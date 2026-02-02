<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-container">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h2 class="modal-title">Actualizar prioridad</h2>
        </div>

        <!-- Body -->
        <div class="modal-body">
         <div>
           <div class="form-group">
            <label class="form-label">
              Nombre de la prioridad:
            </label>
            <input
              v-model="priorityName"
              type="text"
              class="form-input"
              placeholder="Ingresar nombre de prioridad"
              @keyup.enter="submit"
              ref="inputRef"
            />
          </div>

          <div class="form-group">
            <label class="form-label">
              Ingresar nivel la prioridad:
            </label>
            <input
              v-model.trim="priorityLevel"
              type="number"
              min="1"
              class="form-input"
              placeholder="Ingresar nivel  de prioridad"
              @keyup.enter="submit"
            />
          </div>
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
            :disabled="!priorityName"
          >
            Actualizar
          </button>
          <button
            class="btn btn-secondary"
            @click="cancel"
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
import logoSigepro from '@/assets/images/logo-sigepro.png'
import { getTaskPriorityById } from '@/services/taskPriorityService'

const props = defineProps({
  priorityId: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['close', 'updatePriority'])

const priorityName = ref('')
const priorityLevel = ref('')
const inputRef = ref(null)

onMounted(async () => {
  await fetchPriority()
  inputRef.value?.focus()
})

async function fetchPriority() {
  try {
    const data = await getTaskPriorityById(props.priorityId)
    priorityName.value = data.name
    priorityLevel.value = data.level
  } catch (error) {
    console.error('Error al obtener prioridad:', error)
  }
}

function submit() {
  if (priorityName.value.trim()) {
    emit('updatePriority', {
      name: priorityName.value,
      level: priorityLevel.value
    })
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

.btn-secondary:hover {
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
}
</style>
