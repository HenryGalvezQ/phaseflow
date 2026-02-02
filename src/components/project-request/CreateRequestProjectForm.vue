<!-- src/components/project-request/CreateRequestProjectForm.vue -->
<script setup>
import { createProjectRequest } from '@/services/projectRequestService';
import { useNotificationStore } from '@/store/notifications';
import { ref } from 'vue';

const { visible } = defineProps({
  visible: { type: Boolean, required: true }
})

const emit = defineEmits(["close", "successSubmit"])

// Estado para el toggle switch
const hasAdvancedTitle = ref(false)

const form = ref({
  title: "",
  description: "",
  proposedTopic: ""
})
const errors = ref({
  title: "",
  description: "",
  proposedTopic: ""
})
const showErrorMessage = ref("")
const isLoading = ref(false)

const validateForm = () => {
  let valid = true
  errors.value = { title: "", description: "", proposedTopic: "" }

  // Validar siempre el tema propuesto
  if (!form.value.proposedTopic.trim()) {
    errors.value.proposedTopic = "Este campo es obligatorio."
    valid = false
  }

  // Validar título y descripción solo si el toggle está activo
  if (hasAdvancedTitle.value) {
    if (!form.value.title.trim()) {
      errors.value.title = "Este campo es obligatorio."
      valid = false
    }
    if (!form.value.description.trim()) {
      errors.value.description = "Este campo es obligatorio."
      valid = false
    }
  }
  return valid
}

const onSubmit = async () => {
  if (!validateForm()) {
    return
  }
  
  isLoading.value = true
  // Se genera un título único si el usuario no especifica uno.
  const genericTitle = `Propuesta sin título - ${Date.now()}`;
  
  const payload = {
    proposedTopic: form.value.proposedTopic,
    title: hasAdvancedTitle.value ? form.value.title.trim() : genericTitle,
    description: hasAdvancedTitle.value ? form.value.description.trim() : "-------"
  };

  try {
    const data = await createProjectRequest(payload)
    const notify = useNotificationStore()
    notify.show('¡Solicitud creada con éxito!')
    emit("successSubmit", data)
    closeForm()
  } catch (error) {
    showErrorMessage.value = "Ocurrió un error al enviar la propuesta. Intenta nuevamente."
  } finally {
    isLoading.value = false
  }
}
// Agrega esta nueva función
const handleToggle = () => {
  // Primero, verificar si el tema propuesto está vacío
  if (!form.value.proposedTopic.trim()) {
    errors.value.proposedTopic = "Debes llenar el tema propuesto primero.";
    return; // Detiene la activación del switch si el campo está vacío
  }
  
  // Si el campo tiene texto, limpia el error y activa/desactiva el switch
  errors.value.proposedTopic = "";
  hasAdvancedTitle.value = !hasAdvancedTitle.value;

  // Si se acaba de desactivar el switch, limpia los campos y errores asociados
  if (!hasAdvancedTitle.value) {
    form.value.title = "";
    form.value.description = "";
    errors.value.title = "";
    errors.value.description = "";
  }
};

const closeForm = () => {
  form.value = { title: "", description: "", proposedTopic: "" }
  hasAdvancedTitle.value = false;
  // Limpia todos los errores al cerrar
  errors.value = { title: "", description: "", proposedTopic: "" } 
  showErrorMessage.value = ""
  isLoading.value = false
  emit("close")
}


</script>

<template>
  <div v-if="visible" class="modal-overlay">

    <div class="modal-container">

      <div class="content-wrapper">

        <div class="form-section">

          <div class="form-header">
            <h3 class="form-title">Crear Nueva Solicitud de Proyecto</h3>
          </div>

          <form @submit.prevent="onSubmit" class="form-container" id="request-project-form">

            <div class="form-fields">
              <label class="form-label">
                Tema Propuesto
                <input type="text" v-model="form.proposedTopic" class="form-input"
                  placeholder="Ej: Deep Learning">
                <p v-if="errors.proposedTopic" class="error-text">{{ errors.proposedTopic }}</p>
              </label>

              <div class="toggle-container">
                <label class="toggle-label" for="has-title-toggle">
                  ¿Tiene algún título ya pensado o avanzado?
                </label>

                <label class="toggle-switch" :class="{ 'is-active': hasAdvancedTitle }">
                  <input
                    id="has-title-toggle"
                    type="checkbox"
                    :checked="hasAdvancedTitle"
                    @click.prevent="handleToggle"
                  />
                  <span class="slider"></span>
                </label>
              </div>

              <template v-if="hasAdvancedTitle">
                <label class="form-label">
                  Nombre de la Propuesta
                  <input type="text" v-model="form.title" class="form-input"
                    placeholder="Ingrese el nombre de la propuesta">
                  <p v-if="errors.title" class="error-text">{{ errors.title }}</p>
                </label>

                <label class="form-label form-label-expandable">
                  Descripción de la Propuesta
                  <textarea class="form-textarea" placeholder="Agrega una descripción de la propuesta"
                    v-model="form.description"></textarea>
                  <p v-if="errors.description" class="error-text">{{ errors.description }}</p>
                </label>
              </template>
            </div>

            <div v-if="showErrorMessage" class="general-error-message">
              <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ showErrorMessage }}
            </div>

          </form>

        </div>

        <div class="logo-section">
          <div class="logo-container">
            <img src="/src/assets/images/logo-sigepro.png" alt="Logo SIGEPRO" class="logo-image">
          </div>
          <h2 class="company-name">Innovaciencia Perú</h2>

          <div class="form-actions">
            <button class="btn-submit" type="submit" form="request-project-form" :disabled="isLoading">Enviar</button>
            <button class="btn-cancel" @click="closeForm">Cancelar</button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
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
  padding: 16px;
}

.modal-container {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 8px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  width: 100%;
  max-width: 1024px;
  padding: 24px;
  max-height: 90vh;
  overflow-y: auto;
}

.content-wrapper {
  display: flex;
  min-height: 500px;
}

.form-section {
  width: 100%;
  flex-basis: calc(60% - 10px);
  display: flex;
  flex-direction: column;
}

.form-header {
  margin-bottom: 24px;
}

.form-title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 16px;
  text-align: center;
}

.form-container {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 16px; /* Reducido para mejor ajuste */
}

.general-error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #dc2626;
  margin-top: 8px;
}

.error-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.logo-section {
  width: 100%;
  flex-basis: calc(40% - 10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 0;
}

.logo-container {
  margin-bottom: 24px;
}

.logo-image {
  height: 12rem;
  width: auto;
}

.company-name {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Selector corregido para que solo la descripción se expanda */
.form-label-expandable {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.form-input,
.form-textarea {
  margin-top: 10px;
  padding: 14px 10px;
  display: block;
  width: 100%;
  border-radius: 10px;
  border: 1px solid #d1d5db;
}

.form-textarea {
  flex-grow: 1;
  resize: none;
  min-height: 100px; /* Altura mínima para la descripción */
}


.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 16px;
}

.btn-cancel,
.btn-submit {
  font-weight: 600;
  padding: 10px 32px;
  border-radius: 10px;
}

.btn-submit {
  background-color: #1f2937;
  color: #ffff;
}

.btn-submit:hover {
  background-color: rgb(31 41 55 / 0.9);
}
.btn-submit:disabled{
  cursor: not-allowed;
  background-color: rgb(31 41 55 / 0.9)
}

.btn-cancel {
  background-color: #f3f4f6;
  color: #1f2937;
}

.error-text {
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 0.25rem;
}

/* --- Estilos para el Toggle Switch --- */
.toggle-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding: 8px 0;
}
.toggle-label {
    font-size: 1rem;
    color: #374151;
    margin-right: 16px;
}

.toggle-switch {
    position: relative;
    display: inline-block;
    width: 50px;
    height: 28px;
}

.toggle-switch input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    -webkit-transition: .4s;
    transition: .4s;
    border-radius: 28px;
    pointer-events: none;
}

.slider:before {
    position: absolute;
    content: "";
    height: 20px;
    width: 20px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    -webkit-transition: .4s;
    transition: .4s;
    border-radius: 50%;
}



input:focus + .slider {
    box-shadow: 0 0 1px #2563eb;
}

.toggle-switch.is-active .slider {
    background-color: #2563eb;
}

.toggle-switch.is-active .slider:before {
    -webkit-transform: translateX(22px);
    -ms-transform: translateX(22px);
    transform: translateX(22px);
}
</style>