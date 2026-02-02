<template>
  <div class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">
        <div class="form-section">
          <div class="form-header">
            <h3 class="form-title">Editar Tipo de Proyecto</h3>
          </div>
          <form @submit.prevent="onSave" class="form-container" id="project-type-form">
            <div class="form-fields">
              <label class="form-label">
                Nombre del Tipo de Proyecto
                <input type="text" v-model="form.name" class="form-input"
                  placeholder="Ingrese el nombre del tipo de proyecto" :class="{ 'error-input': errors.name }" />
                <p v-if="errors.name" class="error-text">{{ errors.name }}</p>
              </label>
            </div>
          </form>
        </div>

        <div class="logo-section">
          <div class="logo-container">
            <img src="/src/assets/images/logo-sigepro.png" alt="Logo SIGEPRO" class="logo-image">
          </div>
          <h2 class="company-name">Innovaciencia Perú</h2>

          <div class="form-actions">
            <div class="button-row">
              <button class="btn-submit" type="submit" form="project-type-form" :disabled="submitting">
                {{ submitting ? 'Guardando...' : 'Guardar Cambios' }}
              </button>
              <button class="btn-cancel" @click="handleClose">Cancelar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, defineProps, defineEmits } from 'vue'

const props = defineProps(["id", "name"])
const emit = defineEmits(['close', 'save'])

const submitting = ref(false)
const form = reactive({
  name: props.name
})

const errors = reactive({
  name: ''
})

// Watch para limpiar errores cuando el usuario escribe
watch(() => form.name, () => {
  if (errors.name) {
    errors.name = ''
  }
})

const validateForm = () => {
  // Limpiar errores previos
  errors.name = ''

  let isValid = true

  if (!form.name.trim()) {
    errors.name = 'El nombre del tipo de proyecto es requerido'
    isValid = false
  } else if (form.name.trim().length < 3) {
    errors.name = 'El nombre debe tener al menos 3 caracteres'
    isValid = false
  }

  return isValid
}

const onSave = async () => {
  if (!validateForm()) {
    return
  }

  submitting.value = true

  try {
    const updatedProjectType = {
      id: props.id,
      name: form.name.trim()
    }

    emit('save', updatedProjectType)

  } catch (error) {
    console.error('Error al guardar:', error)
  } finally {
    submitting.value = false
  }
}

const handleClose = () => {
  // Limpiar formulario y errores
  emit('close')
  form.name = ''
  errors.name = ''
}


// Limpiar formulario cuando se cierre el modal
watch(() => props.isVisible, (isVisible) => {
  if (!isVisible) {
    form.name = ''
    errors.name = ''
    submitting.value = false
  }
})
</script>

<style scoped>
/* --- INICIO: Estilos actualizados --- */
/* Estilos generales del modal (consistente con otros modales) */
.modal-overlay { position: fixed; top: 0; right: 0; bottom: 0; left: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px; }
.modal-container { background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); border-radius: 8px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); width: 100%; max-width: 800px; padding: 24px; max-height: 90vh; overflow-y: auto; }
.content-wrapper { display: flex; }
.form-section { flex-basis: 60%; display: flex; flex-direction: column; padding-right: 20px; }
.logo-section { flex-basis: 40%; display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px solid #d1d5db; padding-left: 20px; }
.logo-image { height: 8rem; width: auto; }
.company-name { font-size: 20px; font-weight: 700; color: #1f2937; text-align: center; margin-top: 1rem; }

/* Estilos de formulario */
.form-header { margin-bottom: 24px; }
.form-title { font-size: 24px; font-weight: 700; color: #1f2937; }
.form-container { flex-grow: 1; }
.form-fields { display: flex; flex-direction: column; gap: 16px; }
.form-label { display: flex; flex-direction: column; color: #374151; font-weight: 600; }
.form-input { margin-top: 8px; padding: 14px 10px; width: 100%; border-radius: 10px; border: 1px solid #d1d5db; }
.form-input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4); }
.error-input { border-color: #ef4444; }
.error-text { font-size: 0.75rem; color: #ef4444; margin-top: 0.25rem; font-weight: 400; }
.error-general { text-align: center; margin-top: 1rem; }

/* Estilos de botones */
.form-actions { margin-top: 32px; display: flex; flex-direction: column; gap: 16px; width: 100%; }
.button-row { display: flex; gap: 16px; width: 100%; }
.btn-cancel, .btn-submit { font-weight: 600; padding: 12px; border-radius: 10px; flex-grow: 1; cursor: pointer; border: none; }
.btn-submit { background-color: #1f2937; color: #ffffff; }
.btn-submit:hover { background-color: #374151; }
.btn-submit:disabled { cursor: not-allowed; background-color: #9ca3af; }
.btn-cancel { background-color: #f3f4f6; color: #1f2937; border: 1px solid #d1d5db; }
.btn-cancel:hover { background-color: #e5e7eb; }
/* --- FIN: Estilos actualizados --- */
</style>