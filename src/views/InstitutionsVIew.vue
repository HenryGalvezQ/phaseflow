<template>
  <AppLayout>
    <div class="institutions-container">
      <!-- Header -->
      <div class="header">
        <h1 class="title">Instituciones</h1>
        <div class="search-box">
          <input v-model="searchQuery" type="text" placeholder="Buscar.." class="search-input" />
          <!-- <span class="search-icon"></span> -->
        </div>
      </div>

      <div v-if="loading" class="loading">Cargando instituciones...</div>

      <div v-else-if="error" class="error">
        {{ error }}
      </div>

      <!-- Table -->
      <div v-else class="table-container">
        <table class="institutions-table">
          <thead>
            <tr>
              <th>Nombre Institución</th>
              <!-- <th>Número de Proyectos</th> -->
              <th>Ver Proyectos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="institution in filteredInstitutions" :key="institution.id">
              <td>{{ institution.name }}</td>
              <!-- <td>{{ institution.projectCount || 0 }}</td> -->
              <td>
                <RouterLink :to="{
                  path : '/projects',
                  query: {
                    institutions: institution.id
                  }
                }" class="btn-view-projects" @click="viewProjects(institution.id)" >
                  Ver Proyectos
                </RouterLink>
              </td>
              <td>
                <div class="actions">
                  <button
                    class="btn-action btn-edit action-btn config"
                    @click="handleShowUpdateInstitutionModal(institution.id)"
                    title="Editar"
                  ></button>
                  <button
                    class="btn-action btn-delete action-btn reject"
                    @click="handleDeleteInstitution(institution.id)"
                    title="Eliminar"
                  ></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty State -->
        <div v-if="filteredInstitutions.length === 0" class="empty-state">
          No se encontraron instituciones
        </div>
      </div>

      <button class="floating-action-button" @click="handleShowCreateNotificationModal">
          <p>Crear Nueva Institucion</p>
          <span class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        </span>
      </button>
    </div>

    <AddInstitutionModal
      v-if="showCreateNotificationModal"
      @create-institution="handleCreateInstitution"
      @close="showCreateNotificationModal = false"
    />
    <UpdateInstitutionModal
      v-if="showUpdateInstitutionModal"
      @close="showUpdateInstitutionModal = false"
      @update-institution="handleUpdateInstitution"
      :institution-id="currentInstitutionId"
    />
  </AppLayout>
</template>

<script setup>
import AddInstitutionModal from "@/components/institutions/AddInstitutionModal.vue";
import AppLayout from "@/components/layout/AppLayout.vue";
import { createInstitution, getAllInstitutions } from "@/services/institutionService";
import { computed, onMounted, ref } from "vue";
import { deleteInstitution } from "../services/institutionService";
import UpdateInstitutionModal from "@/components/institutions/UpdateInstitutionModal.vue";

// State
const institutions = ref([]);
const searchQuery = ref("");
const loading = ref(false);
const error = ref(null);

const showCreateNotificationModal = ref(false);
const showUpdateInstitutionModal = ref(false);
const currentInstitutionId = ref(null);

// Computed
const filteredInstitutions = computed(() => {
  if (!searchQuery.value) {
    return institutions.value;
  }

  const query = searchQuery.value.toLowerCase();
  return institutions.value.filter((institution) =>
    institution.name?.toLowerCase().includes(query)
  );
});

// Methods
function handleShowCreateNotificationModal() {
  showCreateNotificationModal.value = true;
}

function handleShowUpdateInstitutionModal(id) {
  showUpdateInstitutionModal.value = true;
  currentInstitutionId.value = id;
}

async function handleDeleteInstitution(id) {
  loading.value = true;
  error.value = null;

  try {
    await deleteInstitution(id);

    // Eliminar la institución del arreglo local
    institutions.value = institutions.value.filter((institution) => institution.id !== id);
  } catch (err) {
    error.value = err?.message || "Ocurrió un error al eliminar la institución.";
  } finally {
    loading.value = false;
  }
}

async function handleCreateInstitution(institutionName) {
  loading.value = true;
  error.value = null;

  try {
    const newInstitution = await createInstitution(institutionName);
    console.log("NUEVA ISNTITUCION", newInstitution);

    // Asegurar que el objeto tenga el formato correcto
    const institutionObject = {
      id: newInstitution.data.id,
      name: newInstitution.data.name,
    };

    // Agregar al array de instituciones
    institutions.value.push(institutionObject);

    showCreateNotificationModal.value = false;
  } catch (err) {
    error.value = err?.message || "Ocurrió un error al crear la institución.";
  } finally {
    loading.value = false;
  }
}

async function fetchInstitutions() {
  loading.value = true;
  error.value = null;

  try {
    const response = await getAllInstitutions();
    institutions.value = response.data || [];
  } catch (err) {
    error.value = "Error al cargar las instituciones";
    console.error("Error fetching institutions:", err);
  } finally {
    loading.value = false;
  }
}

function handleUpdateInstitution(updatedInstitution) {
  const index = institutions.value.findIndex(
    (institution) => institution.id === updatedInstitution.id
  );

  if (index !== -1) {
    institutions.value[index] = { ...institutions.value[index], ...updatedInstitution };
  } else {
    console.warn("Institución no encontrada para actualizar:", updatedInstitution.id);
  }
}


onMounted(() => {
  fetchInstitutions();
});
</script>

<style scoped>
.floating-action-button {
  padding: 12px;
  color: #fff;
  font-weight: 600;
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #3b82f6;
  border-radius: 100%;
  transition: background 0.3s;

   @media (width >= 480px) {
        padding: 16px 14px;
        border-radius: unset;
    }

    & p {
      display: none;

      @media (width >= 480px) {
        display: block;
      }
  }

  & .icon {
      @media (width >= 480px) {
        display: none;;
      }
  }
}

.institutions-container {
  max-width: 1200px;
  margin: 0 auto;
  @media (width >= 480px) {
      padding: 2rem;
  }
}

.header {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 10px;

  @media (width >= 480px) {
    justify-content: space-between;
    flex-direction: row;
  }
}

.title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}

.search-box {
  position: relative;
  width: 300px;
  max-width: 100%;
}

.search-input {
  width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.search-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.loading,
.error {
  text-align: center;
  padding: 2rem;
  font-size: 1rem;
}

.error {
  color: #e74c3c;
}

.table-container {
  background: white;
  /* border: 2px solid #4a90e2; */
  border-radius: 8px;
  overflow: hidden;
}

.institutions-table {
  width: 100%;
  border-collapse: collapse;
}

.institutions-table thead {
  background-color: #f8f9fa;
}

.institutions-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #4a90e2;
}

.institutions-table td {
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.institutions-table tbody tr:hover {
  background-color: #f8f9fa;
}

.btn-view-projects {
  display: block;
  padding: 0.5rem 1.5rem;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.3s;
}

.btn-view-projects:hover {
  background-color: #5a6268;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.btn-edit {
  border-color: #4a90e2;
  color: #4a90e2;
}

.btn-edit:hover {
  background-color: #4a90e2;
  color: white;
}

.btn-delete {
  /* border-color: #333; */
  color: #333;
}

.btn-delete:hover {
  background-color: #333;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1rem;
}

/* Configurar */
.action-btn::before {
  content: "";
  width: 20px;
  height: 20px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  filter: brightness(0) invert(1); /* Hace los iconos blancos */
}

.action-btn.config {
  background-color: #6366f1;
  color: white;
}

.action-btn.config:hover:not(:disabled) {
  background-color: #4f46e5;
}

.action-btn.config::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z'/%3E%3C/svg%3E");
}

/* Rechazar */
.action-btn.reject {
  background-color: #ef4444;
  color: white;
}

.action-btn.reject:hover:not(:disabled) {
  background-color: #dc2626;
}

.action-btn.reject::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z'/%3E%3C/svg%3E");
}
</style>
