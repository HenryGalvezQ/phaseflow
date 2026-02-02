<template>
  <div v-if="visible" class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">
        <div>
           <div class="form-section">
          <div class="form-header">
            <h3 class="form-title">Crear Nuevo Tipo de Proyecto</h3>
          </div>
          <form @submit.prevent="onSubmit" class="form-container" id="project-type-form">
            <div class="form-fields">
              <label class="form-label">
                Nombre del Tipo de Proyecto
                <input
                  type="text"
                  v-model="form.name"
                  class="form-input"
                  placeholder="Ej: Tesis de Grado"
                  :class="{ 'error-input': errors.name }"
                />
                <p v-if="errors.name" class="error-text">{{ errors.name }}</p>
              </label>
            </div>
          </form>
        </div>

         <div class="form-actions">
            <div class="button-row">
              <button class="btn-submit" type="submit" form="project-type-form" :disabled="submitting">
                {{ submitting ? 'Guardando...' : 'Guardar' }}
              </button>
              <button class="btn-cancel" @click="handleClose" :disabled="submitting">
                Cancelar
              </button>
            </div>
             <p v-if="generalError" class="error-general error-text">{{ generalError }}</p>
          </div>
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
import { ref, reactive, watch } from 'vue';
import { useNotificationStore } from '@/store/notifications';
import { createType } from '@/services/typeService';

// Props and Emits
defineProps({
  visible: { type: Boolean, required: true }
});
const emit = defineEmits(['close']);

// Component State
const submitting = ref(false);
const generalError = ref('');
const form = reactive({
  name: ''
});
const errors = reactive({
  name: ''
});

watch(() => form.name, () => {
  if (errors.name) errors.name = '';
});

// Validation
const validateForm = () => {
  let isValid = true;
  errors.name = '';
  if (!form.name.trim()) {
    errors.name = 'El nombre es requerido.';
    isValid = false;
  } else if (form.name.trim().length < 3) {
    errors.name = 'El nombre debe tener al menos 3 caracteres.';
    isValid = false;
  }
  return isValid;
};

// Form Submission
const onSubmit = async () => {
  if (!validateForm()) return;

  submitting.value = true;
  generalError.value = '';
  try {
    await createType({ name: form.name.trim() });
    const notify = useNotificationStore();
    notify.show('¡Tipo de proyecto creado con éxito!', 'success');
    emit('close', { created: true });
  } catch (error) {
    console.error('Error al crear el tipo de proyecto:', error);
    generalError.value = error.response?.data?.message || 'Ocurrió un error inesperado.';
  } finally {
    submitting.value = false;
  }
};

// Close Modal
const handleClose = () => {
  emit('close', { created: false });
};
</script>

<style scoped>
/* Estilos generales del modal (consistente con otros modales) */
.modal-overlay { position: fixed; top: 0; right: 0; bottom: 0; left: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px; }
.modal-container { background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); border-radius: 8px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); width: 100%; max-width: 800px; padding: 24px; max-height: 90vh; overflow-y: auto; }
.content-wrapper {
  display: flex;
  flex-direction: column-reverse;
  gap: 16px;
  @media (width >= 480px) {
    flex-direction: row;
  }

}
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
</style>
