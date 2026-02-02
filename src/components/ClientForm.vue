<!-- src/components/ClientForm.vue -->
<template>
  <!-- Overlay con fondo semitransparente -->
  <div v-if="visible" class="modal-overlay">

    <!-- Modal principal -->
    <div class="modal-container">

      <!-- Contenedor principal -->
      <div class="content-wrapper">

        <!-- Sección del formulario -->
        <div class="form-section">

          <!-- Título del formulario -->
          <div class="form-header">
            <h3 class="form-title">Completa tu registro para crear una solicitud de proyecto</h3>
          </div>

          <!-- Formulario -->
          <form @submit.prevent="onConfirm" class="form-container">

            <!-- Campo Número de teléfono -->
            <div class="field-group">
              <label for="phone" class="field-label">
                Número de teléfono
              </label>
              <input
                id="phone"
                type="text"
                v-model="form.phone"
                placeholder="Ingresa tu número telefónico"
                class="field-input"
              />
            </div>

            <!-- Campo Dirección -->
            <div class="field-group">
              <label for="address" class="field-label">
                Dirección
              </label>
              <input
                id="address"
                type="text"
                v-model="form.address"
                placeholder="Ingresa tu dirección"
                class="field-input"
              />
            </div>

            <!-- Botones de acción -->
            <div class="button-group">
              <!-- Botón Confirmar -->
              <button
                type="submit"
                class="btn-confirm"
              >
                Confirmar
              </button>

              <!-- Botón Omitir -->
              <button
                type="button"
                @click="onSkip"
                class="btn-skip"
              >
                Omitir
              </button>
            </div>

          </form>
        </div>

        <!-- Sección derecha - Logo y texto -->
        <div class="logo-section">
          <!-- Logo con libro y birrete -->
          <div class="logo-container">
            <img
              src="/src/assets/images/logo-sigepro.png"
              alt="Logo SIGEPRO"
              class="logo-image"
            >
          </div>
          <!-- Texto Innovaciencia Perú -->
          <h2 class="company-name">Innovaciencia Perú</h2>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import { getAllInstitutions } from '@/services/institutionService'
import { getAllSpecialties } from '@/services/specialtyService'
import { createClient } from '@/services/clientService'
import { useNotificationStore } from '@/store/notifications'


// Props / Emisión de evento
defineProps({
  visible: { type: Boolean, required: true }
})
const emit = defineEmits(['close'])

// Datos reactivos del formulario
const form = ref({
  phone: '',
  address: '',
  institutionId: '',
  specialtyId: '',
})

// Listas que vendrán del backend
const institutions = ref([])
const specialties = ref([])

// Obtener la store de autenticación
const authStore = useAuthStore()

// Cargar instituciones y especialidades al montar el componente
onMounted(async () => {
  try {
    const respInst = await getAllInstitutions()
    institutions.value = respInst.data
  } catch (e) {
    console.error('Error cargando instituciones:', e)
  }

  try {
    const respSpec = await getAllSpecialties()
    specialties.value = respSpec.data
  } catch (e) {
    console.error('Error cargando especialidades:', e)
  }
})

// Función para confirmar y crear cliente
const onConfirm = async () => {
  // Validación de campos requeridos
  if (
    !form.value.phone ||
    !form.value.address 
  ) {
    alert('Por favor completa todos los campos antes de confirmar.')
    return
  }

  //Validar Telefono
  const regex = /^9\d{8}$/;
  if(!regex.test(form.value.phone)){
    alert("Ingrese un número de telefono válido")
    return
  }

  // Obtener userId dinámicamente en el momento del envío
  const currentUserId = authStore.user?.id
  if (!currentUserId) {
    alert('Error: no se detectó el ID del usuario. Recarga la página e inténtalo de nuevo.')
    return
  }

  // Preparar payload para el backend
  const payload = {
    phone: form.value.phone,
    address: form.value.address,
    userId: currentUserId,
  }

  try {
    console.log('Payload a enviar:', payload)
    const newClient = await createClient(payload)
    const notify = useNotificationStore()
    notify.show('¡Se guardaron su datos exitosamente!', 'success')

    emit('close', { created: true, newClient: newClient })
  } catch (err) {
    console.error('Detalles del error al crear cliente:', err.response?.data || err)
    alert('Ocurrió un error al crear tu perfil de cliente.')
    emit('close', { created: false })
  }
}

// Función para omitir el registro
const onSkip = () => {
  emit('close', { created: false })
}
</script>

<style scoped>
/* Overlay del modal */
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
  padding: 1rem;
}

/* Container principal del modal */
.modal-container {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 0.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  width: 100%;
  max-width: 64rem;
  padding: 1.5rem;
  max-height: 90vh;
  overflow-y: auto;
}

/* Wrapper del contenido principal */
.content-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 500px;
}

/* Sección del formulario */
.form-section {
  width: 100%;
  margin-bottom: 2rem;
}

/* Header del formulario */
.form-header {
  margin-bottom: 1.5rem;
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
  text-align: center;
}

/* Container del formulario */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Grupos de campos */
.field-group {
  display: flex;
  flex-direction: column;
}

/* Labels de los campos */
.field-label {
  display: block;
  font-size: 1rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

/* Inputs de texto */
.field-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  transition: all 0.15s ease-in-out;
}

.field-input::placeholder {
  color: #9ca3af;
}

.field-input:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

/* Wrapper para selects */
.select-wrapper {
  position: relative;
}

/* Selects */
.field-select {
  width: 100%;
  padding: 0.75rem 1rem;
  padding-right: 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  appearance: none;
  transition: all 0.15s ease-in-out;
}

.field-select:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

/* Ícono del select */
.select-icon {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.icon-chevron {
  width: 1.25rem;
  height: 1.25rem;
  color: #9ca3af;
}

/* Grupo de botones */
.button-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 1rem;
}

/* Botón confirmar */
.btn-confirm {
  padding: 0.75rem 2rem;
  background-color: #1f2937;
  color: white;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  width: 100%;
}

.btn-confirm:hover {
  background-color: #374151;
}

.btn-confirm:focus {
  outline: none;
  ring: 2px;
  ring-color: #6b7280;
  ring-offset: 2px;
}

/* Botón omitir */
.btn-skip {
  padding: 0.75rem 2rem;
  background-color: white;
  color: #1f2937;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: 1px solid #d1d5db;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  width: 100%;
}

.btn-skip:hover {
  background-color: #f9fafb;
}

.btn-skip:focus {
  outline: none;
  ring: 2px;
  ring-color: #9ca3af;
  ring-offset: 2px;
}

/* Sección del logo */
.logo-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
}

/* Container del logo */
.logo-container {
  margin-bottom: 1.5rem;
}

.logo-image {
  height: 6rem;
  width: auto;
}

/* Nombre de la empresa */
.company-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}

/* Media queries para responsive */

/* Tablet y desktop pequeño */
@media (min-width: 768px) {
  .modal-container {
    padding: 2rem;
  }

  .form-title {
    font-size: 1.875rem;
    text-align: left;
  }

  .button-group {
    flex-direction: row;
    justify-content: flex-start;
  }

  .btn-confirm,
  .btn-skip {
    width: auto;
    padding: 0.75rem 2rem;
  }

  .company-name {
    font-size: 1.5rem;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .content-wrapper {
    flex-direction: row;
    align-items: stretch;
  }

  .form-section {
    width: 66.666667%;
    padding-right: 2rem;
    margin-bottom: 0;
  }

  .logo-section {
    width: 33.333333%;
    padding-left: 2rem;
    padding-top: 0;
  }

  .logo-image {
    height: 8rem;
  }
}

/* Desktop grande */
@media (min-width: 1280px) {
  .modal-container {
    padding: 2.5rem;
  }

  .form-title {
    font-size: 2rem;
  }

  .company-name {
    font-size: 1.75rem;
  }
}
</style>
