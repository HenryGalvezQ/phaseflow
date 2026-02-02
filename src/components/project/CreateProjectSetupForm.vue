<!-- src/components/project/CreateProjectSetupForm.vue -->
<template>
  <div class="content-wrapper">
    <!-- Sección del formulario -->
    <div class="form-section">
      <!-- Título del formulario -->
      <div class="form-header">
        <h3 class="form-title">Crear nuevo proyecto</h3>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleSubmit" class="form-container">
        <!-- Campo Nombre del Proyecto -->
        <div class="field-group">
          <label for="name" class="field-label">
            Nombre del proyecto: <span class="required">*</span>
          </label>
          <input
            id="name"
            type="text"
            v-model="form.name"
            placeholder="Ingresa el nombre de tu proyecto"
            class="field-input"
            required
            maxlength="100"
          />
        </div>

        <!-- Campo Descripción -->
        <div class="field-group">
          <label for="description" class="field-label">
            Descripción del proyecto: <span class="required">*</span>
          </label>
          <textarea
            id="description"
            v-model="form.description"
            rows="4"
            placeholder="Añade una descripción del proyecto"
            class="field-textarea"
            required
            maxlength="500"
          ></textarea>
          <div class="field-helper-text">
            {{ form.description.length }}/500 caracteres
          </div>
        </div>

        <div class="field-group">
          <label for="estimatedTasks" class="field-label">
            Número estimado de tareas: <span class="required">*</span>
          </label>
          <input 
            type="number" 
            id="estimatedTasks" 
            placeholder="Ingresa el número estimado de tareas" 
            class="field-input" 
            min="1" 
            v-model.number="form.numTasks"
            required
          >
        </div>

        <!-- Fila de campos: Fechas -->
        <div class="row-fields">
          <!-- Campo Fecha de inicio -->
          <div class="field-group field-half">
            <label for="startDate" class="field-label">
              Fecha de inicio <span class="required">*</span>
            </label>
            <input
              id="startDate"
              type="date"
              v-model="form.startDate"
              class="field-input field-date"
              required
            />
          </div>

          <!-- Campo Fecha estimada de fin -->
          <div class="field-group field-half">
            <label for="estimatedEndDate" class="field-label">
              Fecha estimada de fin <span class="required">*</span>
            </label>
            <input
              id="estimatedEndDate"
              type="date"
              v-model="form.estimatedEndDate"
              class="field-input field-date"
              :min="minEndDate" required
            />
          </div>
        </div>

        <!-- Campo Tipo de Proyecto -->
        <div class="field-group">
          <label for="type" class="field-label">
            Selecciona el tipo de proyecto <span class="required">*</span>
          </label>
          <div class="select-wrapper">
            <select
              id="type"
              v-model.number="form.typeId"
              class="field-select"
              required
            >
              <option disabled value="">Selecciona una opción</option>
              <option v-for="type in types" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
            <!-- Ícono del dropdown -->
            <div class="select-icon">
              <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </div>
          </div>
        </div>
        

        <!-- NUEVO: Campo Instituciones -->
        <div class="field-group">
          <label for="institutions" class="field-label">
            Selecciona las instituciones <span class="required">*</span>
          </label>
          <div class="multi-select-container">
            <!-- Contenedor de chips seleccionados -->
            <div class="selected-chips" v-if="form.institutionIds.length > 0">
              <div 
                v-for="instId in form.institutionIds" 
                :key="`inst-${instId}`" 
                class="chip"
              >
                <span>{{ institutions.find(i => i.id === instId)?.name || 'Desconocida' }}</span>
                <button 
                  type="button" 
                  @click="removeInstitution(instId)"
                  class="chip-remove"
                >
                  ×
                </button>
              </div>
            </div>
            
            <!-- Select para agregar instituciones -->
            <div class="select-wrapper">
              <select
                id="institutions"
                v-model="selectedInstitution"
                @change="addInstitution"
                class="field-select"
              >
                <option value="">Selecciona una institución</option>
                <option 
                  v-for="institution in availableInstitutions" 
                  :key="institution.id" 
                  :value="institution.id"
                >
                  {{ institution.name }}
                </option>
              </select>
              <div class="select-icon">
                <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </div>
            </div>
            
            <div class="field-helper-text">
              Selecciona al menos una institución
            </div>
          </div>
        </div>

        <!-- NUEVO: Campo Especialidades -->
        <div class="field-group">
          <label for="specialties" class="field-label">
            Selecciona las especialidades <span class="required">*</span>
          </label>
          <div class="multi-select-container">
            <!-- Contenedor de chips seleccionados -->
            <div class="selected-chips" v-if="form.specialtyIds.length > 0">
              <div 
                v-for="specId in form.specialtyIds" 
                :key="`spec-${specId}`" 
                class="chip"
              >
                <span>{{ specialties.find(s => s.id === specId)?.name || 'Desconocida' }}</span>
                <button 
                  type="button" 
                  @click="removeSpecialty(specId)"
                  class="chip-remove"
                >
                  ×
                </button>
              </div>
            </div>
            
            <!-- Select para agregar especialidades -->
            <div class="select-wrapper">
              <select
                id="specialties"
                v-model="selectedSpecialty"
                @change="addSpecialty"
                class="field-select"
              >
                <option value="">Selecciona una especialidad</option>
                <option 
                  v-for="specialty in availableSpecialties" 
                  :key="specialty.id" 
                  :value="specialty.id"
                >
                  {{ specialty.name }}
                </option>
              </select>
              <div class="select-icon">
                <svg class="icon-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </div>
            </div>
            
            <div class="field-helper-text">
              Selecciona al menos una especialidad
            </div>
          </div>
        </div>

        <!-- Botones de acción -->
        <div class="button-group">
          <!-- Botón Crear -->
          <button type="submit" class="btn-confirm">
            Crear proyecto
          </button>
          <!-- Botón Cancelar -->
          <button type="button" @click="$emit('cancel')" class="btn-cancel">
            Cancelar
          </button>
        </div>
      </form>
    </div>

    <!-- Sección derecha - Logo y texto -->
    <div class="logo-section">
      <!-- Logo -->
      <div class="logo-container">
        <img
          src="/src/assets/images/logo_reducido.png"
          alt="Logo SIGEPRO"
          class="logo-image"
        >
      </div>
      <!-- Texto Innovaciencia Perú -->
      <h2 class="company-name">Innovaciencia Perú</h2>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { createProject } from '@/services/projectService'
import { getAllTypes } from '@/services/typeService'

import { getAllInstitutions } from '@/services/institutionService'
import { getAllSpecialties } from '@/services/specialtyService'
import { useNotificationStore } from '@/store/notifications'

const notify = useNotificationStore()

const props = defineProps({
  clientId: { type: Number, required: true },
  solicitudId: { type: [String, Number], required: true }
})
const emit = defineEmits(['project-created', 'cancel'])

const form = ref({
  name: '',
  description: '',
  startDate: new Date().toISOString().split('T')[0], // La fecha actual ya estaba en el modelo de datos
  estimatedEndDate: '',
  typeId: '',
  numTasks: 1,
  institutionIds: [],
  specialtyIds: []
})

const types = ref([])
const institutions = ref([])
const specialties = ref([])

// NUEVO CÓDIGO MODIFICADO:
const minEndDate = computed(() => {
  // Si no se ha seleccionado una fecha de inicio, no hay mínimo.
  if (!form.value.startDate) {
    return '';
  }

  // Obtenemos la fecha de hoy y la ajustamos a medianoche para una comparación precisa.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Obtenemos la fecha de inicio seleccionada por el usuario.
  const selectedStartDate = new Date(form.value.startDate);

  // Calculamos la fecha mínima según la regla original (inicio + 2 días).
  const minDateFromStart = new Date(form.value.startDate);
  minDateFromStart.setDate(minDateFromStart.getDate() + 2);

  // **INICIO DE LA NUEVA LÓGICA**
  // Comparamos si la fecha de inicio seleccionada es anterior a hoy.
  if (selectedStartDate < today) {
    // Si la fecha de inicio está en el pasado, la fecha de fin mínima es mañana.
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  } else {
    // Si la fecha de inicio es hoy o en el futuro, se mantiene la regla original.
    return minDateFromStart.toISOString().split('T')[0];
  }
  // **FIN DE LA NUEVA LÓGICA**
});


// Este watcher observa la fecha de inicio. Si cambia, y la fecha de fin ahora es inválida,
// la resetea para forzar al usuario a elegir una nueva fecha válida.
watch(() => form.value.startDate, (newStartDate) => {
  if (newStartDate && form.value.estimatedEndDate) {
    const start = new Date(newStartDate);
    const end = new Date(form.value.estimatedEndDate);
    if (end <= start) {
      form.value.estimatedEndDate = ''; // Limpiar si la fecha fin es anterior o igual
    }
  }
});
onMounted(async () => {
  try {
    console.log("====")
    const resp = await getAllTypes()
    types.value = Array.isArray(resp.data) ? resp.data : []
    console.log("====")

    // CARGAR INSTITUCIONES
    const institutionsResp = await getAllInstitutions()
    institutions.value = Array.isArray(institutionsResp.data) ? institutionsResp.data : []
    
    // CARGAR ESPECIALIDADES
    const specialtiesResp = await getAllSpecialties()
    specialties.value = Array.isArray(specialtiesResp.data) ? specialtiesResp.data : []
    

  } catch (err) {
    console.error('Error al cargar datos:', err)
    notify.show('Error al cargar los datos del formulario', 'error')
  }
})

// NUEVAS VARIABLES PARA MULTI-SELECCIÓN
const selectedInstitution = ref('')
const selectedSpecialty = ref('')

// COMPUTED PARA INSTITUCIONES DISPONIBLES (excluir ya seleccionadas)
const availableInstitutions = computed(() => {
  return institutions.value.filter(inst => !form.value.institutionIds.includes(inst.id))
})

// COMPUTED PARA ESPECIALIDADES DISPONIBLES (excluir ya seleccionadas)
const availableSpecialties = computed(() => {
  return specialties.value.filter(spec => !form.value.specialtyIds.includes(spec.id))
})

// MÉTODOS PARA MANEJAR INSTITUCIONES
const addInstitution = () => {
  if (selectedInstitution.value && !form.value.institutionIds.includes(selectedInstitution.value)) {
    form.value.institutionIds.push(selectedInstitution.value)
    selectedInstitution.value = '' // Reset select
  }
}

const removeInstitution = (institutionId) => {
  const index = form.value.institutionIds.indexOf(institutionId)
  if (index > -1) {
    form.value.institutionIds.splice(index, 1)
  }
}

// MÉTODOS PARA MANEJAR ESPECIALIDADES
const addSpecialty = () => {
  if (selectedSpecialty.value && !form.value.specialtyIds.includes(selectedSpecialty.value)) {
    form.value.specialtyIds.push(selectedSpecialty.value)
    selectedSpecialty.value = '' // Reset select
  }
}

const removeSpecialty = (specialtyId) => {
  const index = form.value.specialtyIds.indexOf(specialtyId)
  if (index > -1) {
    form.value.specialtyIds.splice(index, 1)
  }
}

const handleSubmit = async () => {
  // Validaciones adicionales
  if (form.value.institutionIds.length === 0) {
    notify.show('Debes seleccionar al menos una institución', 'error')
    return
  }
  
  if (form.value.specialtyIds.length === 0) {
    notify.show('Debes seleccionar al menos una especialidad', 'error')
    return
  }

  try {
    const payload = {
      ...form.value,
      clientId: props.clientId
    }
    console.log("CLIENTE ID: " + props.clientId)
    const newProject = await createProject(payload)
    emit('project-created', { id: newProject.id, tasks: newProject.numTasks })
    notify.show('¡Proyecto creado con éxito!', 'success')

  } catch (err) {
    console.error('Error al crear proyecto:', err)
    notify.show('No se pudo crear el proyecto', 'error')
  }
}


</script>

<style scoped>
/* Wrapper del contenido principal */
.content-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 500px;
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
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

.required {
  color: #ef4444;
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

/* Campo de fecha */
.field-date {
  position: relative;
}

/* Textarea */
.field-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  background-color: white;
  color: #374151;
  font-size: 1rem;
  resize: none;
  transition: all 0.15s ease-in-out;
}

.field-textarea::placeholder {
  color: #9ca3af;
}

.field-textarea:focus {
  outline: none;
  ring: 2px;
  ring-color: #60a5fa;
  border-color: transparent;
}

.field-helper-text {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

/* Fila de campos */
.row-fields {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.field-half {
  width: 100%;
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

/* Botón cancelar */
.btn-cancel {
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

.btn-cancel:hover {
  background-color: #f9fafb;
}

.btn-cancel:focus {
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
  .content-wrapper {
    padding: 2rem;
  }

  .form-title {
    font-size: 1.875rem;
    text-align: left;
  }

  .row-fields {
    flex-direction: row;
    gap: 1rem;
  }

  .field-half {
    flex: 1;
  }

  .button-group {
    flex-direction: row;
    justify-content: flex-start;
  }

  .btn-confirm,
  .btn-cancel {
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
  .content-wrapper {
    padding: 2.5rem;
  }

  .form-title {
    font-size: 2rem;
  }

  .company-name {
    font-size: 1.75rem;
  }
}
.multi-select-container {
  width: 100%;
}

.selected-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  padding: 8px;
  min-height: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background-color: #f9fafb;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: #5d5f62;
  color: white;
  padding: 4px 8px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
}

.chip span {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chip-remove {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.chip-remove:hover {
  background-color: rgba(101, 94, 94, 0.2);
}

.chip-remove:focus {
  outline: none;
  background-color: rgba(68, 64, 64, 0.3);
}

/* Responsive para chips */
@media (max-width: 768px) {
  .selected-chips {
    gap: 6px;
  }
  
  .chip {
    font-size: 12px;
    padding: 3px 6px;
  }
  
  .chip span {
    max-width: 120px;
  }
}
</style>