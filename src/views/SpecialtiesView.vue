<template>
  <AppLayout>
    <div class="specialties-container">
      <!-- Header -->
      <div class="header">
        <h1 class="title">Especialidades</h1>
        <div class="search-box">
          <input v-model="searchQuery" type="text" placeholder="Buscar.." class="search-input" />
        </div>
      </div>

      <div v-if="loading" class="loading">Cargando especialidades...</div>

      <div v-else-if="error" class="error">
        {{ error }}
      </div>

      <!-- Table -->
      <div v-else class="table-container">
        <table class="specialties-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre Especialidad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="specialty in filteredSpecialties" :key="specialty.id">
              <!-- <td>{{ specialty.id }}</td> -->
              <td>{{ specialty.name }}</td>
               <td>
                <RouterLink class="btn-view-projects" @click="viewProjects(institution.id)" :to="{
                  path: '/projects',
                  query: {
                    specialties: specialty.id
                  }
                }">
                  Ver Proyectos
                </RouterLink>
              </td>
              <td>
                <div class="actions">
                  <button
                    class="btn-action btn-edit action-btn config"
                    @click="handleShowUpdateSpecialtyModal(specialty.id)"
                    title="Editar"
                  ></button>
                  <button
                    class="btn-action btn-delete action-btn reject"
                    @click="handleDeleteSpecialty(specialty.id)"
                    title="Eliminar"
                  ></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty State -->
        <div v-if="filteredSpecialties.length === 0" class="empty-state">
          No se encontraron especialidades
        </div>
      </div>

      <button class="floating-action-button" @click="handleShowCreateSpecialtyModal">
        <p>Crear Nueva Especialidad</p>
        <span class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        </span>
      </button>
    </div>

    <AddSpecialtyModal
      v-if="showCreateSpecialtyModal"
      @close="showCreateSpecialtyModal = false"
      @create-specialty="handleCreateSpecialty"
    />
    <UpdateSpecialtyModal
      v-if="showUpdateSpecialtyModal"
      @close="showUpdateSpecialtyModal = false"
      @update-specialty="handleUpdateSpecialty"
      :specialty-id="currentSpecialtyId"
    />
  </AppLayout>
</template>

<script setup>
import AppLayout from "@/components/layout/AppLayout.vue";
import AddSpecialtyModal from "@/components/specialties/AddSpecialtyModal.vue";
import UpdateSpecialtyModal from "@/components/specialties/UpdateSpecialtyModal.vue";
import { getAllSpecialties, createSpecialty, deleteSpecialty } from "@/services/specialtyService";
import { computed, onMounted, ref } from "vue";

// State
const specialties = ref([]);
const searchQuery = ref("");
const loading = ref(false);
const error = ref(null);

const showCreateSpecialtyModal = ref(false);
const showUpdateSpecialtyModal = ref(false);
const currentSpecialtyId = ref(null);

// Computed
const filteredSpecialties = computed(() => {
  if (!searchQuery.value) {
    return specialties.value;
  }

  const query = searchQuery.value.toLowerCase();
  return specialties.value.filter((specialty) =>
    specialty.name?.toLowerCase().includes(query)
  );
});

// Methods
function handleShowCreateSpecialtyModal() {
  showCreateSpecialtyModal.value = true;
}

function handleShowUpdateSpecialtyModal(id) {
  showUpdateSpecialtyModal.value = true;
  currentSpecialtyId.value = id;
}

async function handleDeleteSpecialty(id) {
  if (!confirm("¿Está seguro de eliminar esta especialidad?")) {
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    await deleteSpecialty(id);

    // Eliminar la especialidad del arreglo local
    specialties.value = specialties.value.filter((specialty) => specialty.id !== id);
  } catch (err) {
    error.value = err?.message || "Ocurrió un error al eliminar la especialidad.";
  } finally {
    loading.value = false;
  }
}

async function handleCreateSpecialty(specialtyName) {
  loading.value = true;
  error.value = null;

  try {
    const newSpecialty = await createSpecialty(specialtyName);

    // Asegurar que el objeto tenga el formato correcto
    const specialtyObject = {
      id: newSpecialty.data.id,
      name: newSpecialty.data.name,
    };

    // Agregar al array de especialidades
    specialties.value.push(specialtyObject);

    showCreateSpecialtyModal.value = false;
  } catch (err) {
    error.value = err?.message || "Ocurrió un error al crear la especialidad.";
  } finally {
    loading.value = false;
  }
}

async function fetchSpecialties() {
  loading.value = true;
  error.value = null;

  try {
    const response = await getAllSpecialties();
    specialties.value = response.data || [];
  } catch (err) {
    error.value = "Error al cargar las especialidades";
    console.error("Error fetching specialties:", err);
  } finally {
    loading.value = false;
  }
}

function handleUpdateSpecialty(updatedSpecialty) {
  const index = specialties.value.findIndex(
    (specialty) => specialty.id === updatedSpecialty.id
  );

  if (index !== -1) {
    specialties.value[index] = { ...specialties.value[index], ...updatedSpecialty };
  } else {
    console.warn("Especialidad no encontrada para actualizar:", updatedSpecialty.id);
  }

  showUpdateSpecialtyModal.value = false;
}

onMounted(() => {
  fetchSpecialties();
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

.floating-action-button:hover {
  background: #2563eb;
}

.specialties-container {
  max-width: 1200px;
  margin: 0 auto;
  @media (width >= 480px) {
      padding: 2rem;
  }
}

.header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  margin-bottom: 2rem;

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
  border-radius: 8px;
  overflow-x: auto;
}

.specialties-table {
  width: 100%;
  border-collapse: collapse;
}

.specialties-table thead {
  background-color: #f8f9fa;
}

.specialties-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #4a90e2;
}

.specialties-table td {
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.specialties-table tbody tr:hover {
  background-color: #f8f9fa;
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
  filter: brightness(0) invert(1);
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
</style>
