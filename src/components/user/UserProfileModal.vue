<template>
  <div class="modal-overlay">
    <div class="modal-container">
      <div class="content-wrapper">
        <div class="form-section">
          <template v-if="view === 'details'">
            <div class="form-header">
              <h3 class="form-title">Mi Perfil</h3>
            </div>
            <form @submit.prevent="onSave" class="form-container" id="profile-form">
              <div class="form-fields">
                <label class="form-label">
                  Nombres
                  <input type="text" v-model="userForm.firstName" class="form-input" disabled />
                </label>
                <label class="form-label">
                  Apellidos
                  <input type="text" v-model="userForm.lastName" class="form-input" disabled />
                </label>
                <label class="form-label">
                  Email
                  <input type="email" v-model="userForm.email" class="form-input" disabled />
                </label>

                <!-- Solo mostrar campos de cliente si existe clientId -->
                <template v-if="isClient">
                  <label class="form-label">
                    Número de teléfono
                    <input
                      type="text"
                      v-model="detailsForm.phone"
                      class="form-input"
                      :disabled="!isEditing"
                    />
                  </label>
                  <label class="form-label">
                    Dirección
                    <input
                      type="text"
                      v-model="detailsForm.address"
                      class="form-input"
                      :disabled="!isEditing"
                    />
                  </label>
                </template>
              </div>
            </form>
          </template>

          <template v-if="view === 'password'">
            <div class="form-header">
              <h3 class="form-title">Cambiar Contraseña</h3>
            </div>
            <form @submit.prevent="onPasswordSave" class="form-container" id="password-form">
              <div class="form-fields">
                <label class="form-label">
                  Antigua Contraseña
                  <div class="password-wrapper">
                    <input :type="showOldPassword ? 'text' : 'password'" v-model="passwordForm.oldPassword" class="form-input" />
                    <button type="button" @click="showOldPassword = !showOldPassword" class="btn-mostrar-ocultar">
                      <svg v-if="!showOldPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
                    </button>
                  </div>
                  <p v-if="passwordErrors.oldPassword" class="error-text">{{ passwordErrors.oldPassword }}</p>
                </label>
                <label class="form-label">
                  Nueva Contraseña
                  <div class="password-wrapper">
                    <input :type="showNewPassword ? 'text' : 'password'" v-model="passwordForm.newPassword" class="form-input" />
                     <button type="button" @click="showNewPassword = !showNewPassword" class="btn-mostrar-ocultar">
                      <svg v-if="!showNewPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
                    </button>
                  </div>
                  <p v-if="passwordErrors.newPassword" class="error-text">{{ passwordErrors.newPassword }}</p>
                </label>
                <label class="form-label">
                  Repetir Nueva Contraseña
                  <div class="password-wrapper">
                    <input :type="showConfirmPassword ? 'text' : 'password'" v-model="passwordForm.confirmPassword" class="form-input" />
                     <button type="button" @click="showConfirmPassword = !showConfirmPassword" class="btn-mostrar-ocultar">
                      <svg v-if="!showConfirmPassword" class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      <svg v-else class="icono-ojo" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" /></svg>
                    </button>
                  </div>
                  <p v-if="passwordErrors.confirmPassword" class="error-text">{{ passwordErrors.confirmPassword }}</p>
                </label>
              </div>
            </form>
          </template>
        </div>

        <div class="logo-section">
          <div class="logo-container">
            <img src="/src/assets/images/logo-sigepro.png" alt="Logo SIGEPRO" class="logo-image">
          </div>
          <h2 class="company-name">Innovaciencia Perú</h2>

          <div class="form-actions">
            <template v-if="view === 'details'">
              
              <template v-if="!isEditing">
                <div class="button-row">
                  <button class="btn-submit" type="button" @click="handleEdit">Editar</button>
                  <button class="btn-cancel" @click="handleClose">Cerrar</button>
                </div>
              </template>
              <template v-else>
                <div class="button-row">
                  <button class="btn-submit" type="submit" form="profile-form" :disabled="submitting">
                    {{ submitting ? 'Actualizando...' : 'Actualizar' }}
                  </button>
                  <button class="btn-cancel" @click="handleCancelEdit">Cancelar</button>
                </div>
              </template>
            </template>

            <template v-if="view === 'password'">
              <div class="button-row">
                <button class="btn-submit" type="submit" form="password-form" :disabled="submitting">
                  {{ submitting ? 'Guardando...' : 'Guardar' }}
                </button>
                <button class="btn-cancel" @click="showDetailsView">Volver</button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { useNotificationStore } from '@/store/notifications';
import { getClientById, getMyClientProfile, updateClient } from '@/services/clientService';
import { updateUserPassword, getUserById } from '@/services/userService';

const props = defineProps(["userId", "clientId"])
console.log("PROPS", props);

const emit = defineEmits(["closeModal"])

const authStore = useAuthStore();
const uiStore = useUiStore();
const notify = useNotificationStore();

const view = ref('details');
const isEditing = ref(false);
const loading = ref(true);
const submitting = ref(false);

// Datos del usuario (siempre disponibles)
const userForm = ref({ firstName: '', lastName: '', email: '' });

// Datos del cliente (solo si existe clientId)
const detailsForm = ref({ phone: '', address: '' });
const originalClientData = ref(null);

const passwordForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });
const passwordErrors = ref({ oldPassword: '', newPassword: '', confirmPassword: '' });

const showOldPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// Computed para saber si el usuario es cliente
// const isClient = computed(() => authStore.clientId !== null && authStore.clientId !== undefined);
const isClient = computed(() => Boolean(props.clientId))

// watch(isClient, async (newVal) => {
//     if(newVal){
//        try {
//         const clientProfile = await getMyClientProfile();
//         originalClientData.value = clientProfile;
//         detailsForm.value.phone = clientProfile.phone || '';
//         detailsForm.value.address = clientProfile.address || '';
//         console.log("Datos"+ authStore.user.id)
//       } catch (clientError) {
//         console.warn('No se pudo cargar perfil de cliente:', clientError);
//         // No es error crítico si el usuario no es cliente
//       }
//     }
// } )

onMounted(async () => {
  try {
    // 1. Cargar datos del usuario (siempre)
    // const userData = await getUserById(authStore.user.id);
    const userData = await getUserById(props.userId);
    console.log("USER_daTA",userData);
    userForm.value = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email
    };

    console.log("ID"+ authStore.user.id)
    // 2. Cargar datos del cliente solo si existe clientId
    // if (isClient.value) {
    // if (userData.roleName === "Cliente") {
    //   isClient.value = true
    // }
    if(isClient.value){
       try {
        const clientProfile = await getClientById(props.clientId);
        originalClientData.value = clientProfile;
        detailsForm.value.phone = clientProfile.phone || '';
        detailsForm.value.address = clientProfile.address || '';
        console.log("Datos"+ authStore.user.id)
      } catch (clientError) {
        console.warn('No se pudo cargar perfil de cliente:', clientError);
        // No es error crítico si el usuario no es cliente
      }
    }
  } catch (error) {
    console.error('Error al cargar perfil:', error);
    notify.show('No se pudo cargar tu perfil.', 'error');
    handleClose()
  } finally {
    loading.value = false;
  }
});

const showPasswordView = () => { view.value = 'password'; isEditing.value = false; };
const showDetailsView = () => {
  view.value = 'details';
  passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
  passwordErrors.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
};

const handleEdit = () => isEditing.value = true;
const handleClose = () => {
  emit("closeModal")
};
const handleCancelEdit = () => {
  if (isClient.value && originalClientData.value) {
    detailsForm.value.phone = originalClientData.value.phone || '';
    detailsForm.value.address = originalClientData.value.address || '';
  }
  isEditing.value = false;
};

const onSave = async () => {
  // Solo permitir guardar si es cliente
  if (!isClient.value) {
    notify.show('No tienes perfil de cliente para actualizar.', 'warning');
    return;
  }

  submitting.value = true;
  try {
    const payload = {
      phone: detailsForm.value.phone,
      address: detailsForm.value.address,
      institutionId: originalClientData.value?.institutionId,
      specialtyId: originalClientData.value?.specialtyId,
    };
    // const updatedProfile = await updateClient(authStore.clientId, payload);
    const updatedProfile = await updateClient(props.clientId, payload);
    originalClientData.value = updatedProfile;
    detailsForm.value.phone = updatedProfile.phone || '';
    detailsForm.value.address = updatedProfile.address || '';
    notify.show('¡Perfil actualizado con éxito!', 'success');
    isEditing.value = false;
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    notify.show('Ocurrió un error al actualizar tu perfil.', 'error');
  } finally {
    submitting.value = false;
  }
};

const validatePasswordForm = () => {
  passwordErrors.value = { oldPassword: '', newPassword: '', confirmPassword: '' };
  let valid = true;
  const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,255}$/;
  if (!passwordForm.value.oldPassword) {
    passwordErrors.value.oldPassword = 'La contraseña antigua es obligatoria.';
    valid = false;
  }
  if (!passwordForm.value.newPassword) {
    passwordErrors.value.newPassword = 'La nueva contraseña es obligatoria.';
    valid = false;
  } else if (!pwdRegex.test(passwordForm.value.newPassword)) {
    passwordErrors.value.newPassword = 'Debe tener 8+ caracteres, mayúscula, minúscula y número.';
    valid = false;
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordErrors.value.confirmPassword = 'Las contraseñas no coinciden.';
    valid = false;
  }
  return valid;
};

const onPasswordSave = async () => {
  if (!validatePasswordForm()) return;
  submitting.value = true;
  try {
    await updateUserPassword(
      props.userId,
      userForm.value.firstName,
      userForm.value.lastName,
      passwordForm.value.newPassword
    );
    notify.show('Contraseña actualizada con éxito', 'success');
    showDetailsView();
  } catch (error) {
    console.error('Error al cambiar la contraseña:', error);
    notify.show('No se pudo cambiar la contraseña.', 'error');
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
/* Estilos generales del modal */
.modal-overlay { position: fixed; top: 0; right: 0; bottom: 0; left: 0; background-color: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px; }
.modal-container { background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); border-radius: 8px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); width: 100%; max-width: 1024px; padding: 24px; max-height: 90vh; overflow-y: auto; }
.content-wrapper { display: flex; min-height: 500px; }
.form-section { width: 100%; flex-basis: calc(60% - 10px); display: flex; flex-direction: column; }
.logo-section { width: 100%; flex-basis: calc(40% - 10px); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px 0; }
.logo-container { margin-bottom: 24px; }
.logo-image { height: 12rem; width: auto; }
.company-name { font-size: 20px; font-weight: 700; color: #1f2937; text-align: center; }
.loading-indicator { padding: 2rem; text-align: center; color: #4A5568; }

/* Estilos de formulario */
.form-header { margin-bottom: 24px; }
.form-title { font-size: 24px; font-weight: 700; color: #1f2937; margin-bottom: 16px; text-align: center; }
.form-container { flex-grow: 1; display: flex; flex-direction: column; gap: 16px; }
.form-fields { display: flex; flex-direction: column; gap: 16px; }
.form-label { display: flex; flex-direction: column; color: #374151; font-weight: 600; }
.form-input { margin-top: 8px; padding: 14px 10px; display: block; width: 100%; border-radius: 10px; border: 1px solid #d1d5db; transition: all 0.2s; }
.form-input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4); }
.form-input:disabled { background-color: #e5e7eb; color: #6b7280; cursor: not-allowed; border-color: #d1d5db; }
.error-text { font-size: 0.75rem; color: #ef4444; margin-top: 0.25rem; }

/* Estilos de botones y acciones */
.form-actions { margin-top: 32px; display: flex; flex-direction: column; gap: 16px; width: 100%; padding: 0 2rem; }
.button-row { display: flex; gap: 16px; width: 100%; }
.btn-cancel, .btn-submit, .btn-secondary { font-weight: 600; padding: 12px; border-radius: 10px; flex-grow: 1; cursor: pointer; border: none; transition: all 0.2s; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-submit { background-color: #1f2937; color: #ffffff; }
.btn-submit:hover { background-color: #374151; }
.btn-submit:disabled { cursor: not-allowed; background-color: #9ca3af; }
.btn-cancel { background-color: #f3f4f6; color: #1f2937; border: 1px solid #d1d5db; }
.btn-cancel:hover { background-color: #e5e7eb; }
.btn-secondary { background-color: #6b7280; color: white; border: 1px solid #4b5563; }
.btn-secondary:hover { background-color: #4b5563; }
.button-icon { width: 20px; height: 20px; }

/* Estilos para el ícono de ojo */
.password-wrapper { position: relative; }
.btn-mostrar-ocultar { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); background: transparent; border: none; cursor: pointer; padding: 0.25rem; color: #6b7280; }
.btn-mostrar-ocultar:hover { color: #374151; }
.icono-ojo { width: 1.25rem; height: 1.25rem; }
</style>
