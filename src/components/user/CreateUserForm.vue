<template>
  <div v-if="visible" class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">
        <div class="form-section">
          <div class="form-header">
            <h3 class="form-title">Crear Nuevo Usuario</h3>
          </div>

          <form @submit.prevent="onSubmit" class="form-container" id="create-user-form">
            <div class="form-fields">
              <label class="form-label">
                Nombres
                <input type="text" v-model="form.firstName" class="form-input"
                  placeholder="Ingrese los nombres del usuario" :class="{ 'error-input': errors.firstName }" />
                <p v-if="errors.firstName" class="error-text">{{ errors.firstName }}</p>
              </label>

              <label class="form-label">
                Apellidos
                <input type="text" v-model="form.lastName" class="form-input"
                  placeholder="Ingrese los apellidos del usuario" :class="{ 'error-input': errors.lastName }" />
                <p v-if="errors.lastName" class="error-text">{{ errors.lastName }}</p>
              </label>

              <label class="form-label">
                Correo Electrónico
                <input type="email" v-model="form.email" class="form-input"
                  placeholder="ejemplo@correo.com" :class="{ 'error-input': errors.email }" />
                <p v-if="errors.email" class="error-text">{{ errors.email }}</p>
              </label>

              <label class="form-label">
                Contraseña
                <div class="password-wrapper">
                  <input :type="showPassword ? 'text' : 'password'" v-model="form.password" class="form-input" 
                    placeholder="Ingrese una contraseña segura" :class="{ 'error-input': errors.password }" />
                  <button type="button" @click="showPassword = !showPassword" class="btn-mostrar-ocultar">
                    <svg v-if="!showPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
                  </button>
                </div>
                 <p v-if="errors.password" class="error-text">{{ errors.password }}</p>
              </label>

              <label class="form-label">
                Rol del Usuario
                <select v-model="form.roleName" class="form-input">
                  <option value="Cliente">Cliente</option>
                  <option value="Colaborador">Colaborador</option>
                </select>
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
              <button class="btn-submit" type="submit" form="create-user-form" :disabled="submitting">
                {{ submitting ? 'Guardando...' : 'Guardar' }}
              </button>
              <button class="btn-cancel" @click="handleClose" :disabled="submitting">
                Cancelar
              </button>
            </div>
             <p v-if="generalError" class="error-general error-text">{{ generalError }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import { useNotificationStore } from '@/store/notifications';
import { createUser } from '@/services/userService';

// Props and Emits
defineProps({
  visible: { type: Boolean, required: true }
});
const emit = defineEmits(['close']);

// Component State
const submitting = ref(false);
const generalError = ref('');
const showPassword = ref(false); // Estado para el ícono del ojo
const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  roleName: 'Cliente',
});
const errors = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
});

// Watchers to clear errors on input
watch(() => form.firstName, () => { if (errors.firstName) errors.firstName = '' });
watch(() => form.lastName, () => { if (errors.lastName) errors.lastName = '' });
watch(() => form.email, () => { if (errors.email) errors.email = '' });
watch(() => form.password, () => { if (errors.password) errors.password = '' });

// Validation Logic
const validateForm = () => {
  let isValid = true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!form.firstName.trim()) {
    errors.firstName = 'El nombre es requerido.';
    isValid = false;
  }
  if (!form.lastName.trim()) {
    errors.lastName = 'El apellido es requerido.';
    isValid = false;
  }
  if (!form.email.trim()) {
    errors.email = 'El correo es requerido.';
    isValid = false;
  } else if (!emailRegex.test(form.email)) {
    errors.email = 'El formato del correo es inválido.';
    isValid = false;
  }
  if (!form.password) {
    errors.password = 'La contraseña es requerida.';
    isValid = false;
  } else if (!pwdRegex.test(form.password)) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.';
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
    const newUser = await createUser(form);
    const notify = useNotificationStore();
    notify.show(`¡Usuario ${newUser.firstName} creado con éxito!`, 'success');
    emit('close', { created: true });
  } catch (error) {
    console.error('Error al crear usuario:', error);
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
/* Estilos generales del modal */
.modal-overlay { position: fixed; top: 0; right: 0; bottom: 0; left: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px; }
.modal-container { background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); border-radius: 8px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); width: 100%; max-width: 1024px; padding: 24px; max-height: 90vh; overflow-y: auto; }
.content-wrapper { display: flex; min-height: 500px; flex-direction: row; }
.form-section { width: 100%; flex-basis: calc(60% - 10px); display: flex; flex-direction: column; }
.logo-section { width: 100%; flex-basis: calc(40% - 10px); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px 0; }
.logo-container { margin-bottom: 24px; }
.logo-image { height: 12rem; width: auto; }
.company-name { font-size: 20px; font-weight: 700; color: #1f2937; text-align: center; }

/* Estilos de formulario */
.form-header { margin-bottom: 24px; }
.form-title { font-size: 24px; font-weight: 700; color: #1f2937; margin-bottom: 16px; text-align: center; }
.form-container { flex-grow: 1; display: flex; flex-direction: column; gap: 16px; }
.form-fields { display: flex; flex-direction: column; gap: 16px; }
.form-label { display: flex; flex-direction: column; color: #374151; font-weight: 600; }
.form-input { margin-top: 8px; padding: 14px 10px; display: block; width: 100%; border-radius: 10px; border: 1px solid #d1d5db; transition: all 0.2s; }
.form-input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4); }
.error-input { border-color: #ef4444; }
.error-text { font-size: 0.75rem; color: #ef4444; margin-top: 0.25rem; }
.error-general { text-align: center; margin-top: 1rem; }

/* Estilos de botones y acciones */
.form-actions { margin-top: 32px; display: flex; flex-direction: column; gap: 16px; width: 100%; padding: 0 2rem; }
.button-row { display: flex; gap: 16px; width: 100%; }
.btn-cancel, .btn-submit { font-weight: 600; padding: 12px; border-radius: 10px; flex-grow: 1; cursor: pointer; border: none; transition: all 0.2s; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-submit { background-color: #1f2937; color: #ffffff; }
.btn-submit:hover { background-color: #374151; }
.btn-submit:disabled { cursor: not-allowed; background-color: #9ca3af; }
.btn-cancel { background-color: #f3f4f6; color: #1f2937; border: 1px solid #d1d5db; }
.btn-cancel:hover { background-color: #e5e7eb; }

/* Estilos para el ícono de ojo */
.password-wrapper { position: relative; }
.password-wrapper .form-input { padding-right: 2.5rem; }
.btn-mostrar-ocultar { position: absolute; right: 0.5rem; top: 50%; transform: translateY(-50%); background: transparent; border: none; cursor: pointer; padding: 0.25rem; color: #6b7280; }
.btn-mostrar-ocultar:hover { color: #374151; }
.icono-ojo { width: 1.25rem; height: 1.25rem; }

@media (max-width: 768px) {
  .content-wrapper { flex-direction: column-reverse; }
}
</style>