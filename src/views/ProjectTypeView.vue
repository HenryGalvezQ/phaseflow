<template>
  <AppLayout>
    <button @click="goToHome" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Volver a la Gestión
    </button>

    <div class="tipos-proyectos-container">
      <div class="header">
        <h2 class="title">Tipos de proyectos</h2>
        <div class="header-controls">
          <div class="search-container">
            <input type="search" placeholder="Buscar..." v-model="searchTerm" class="search-input" />
          </div>
          <!-- <button class="btn btn-primary" @click="showCreateModal = true">
            Crear Tipo de Proyecto
          </button> -->
        </div>
      </div>

      <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
          <p class="loading-text">Cargando tipos de proyecto...</p>
      </div>

      <div v-else class="table-container">
        <table class="tipos-proyectos-table">
          <thead>
            <tr>
              <th>Tipo de Proyecto</th>
              <th>Número de Proyectos</th>
              <th>Ver Proyectos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!filteredTipos || filteredTipos.length === 0">
                <td colspan="4" class="text-center py-4">No se encontraron tipos de proyecto.</td>
            </tr>
            <tr v-for="tipo in filteredTipos" :key="tipo.id" :class="{ 'selected-row': tipo.isSelected }">
              <td>{{ tipo.name }}</td>
              <td class="number-cell">{{ tipo.numProjects }}</td>
              <td class="action-cell">
                <button class="btn-ver-proyectos" @click="handleVerProyectos(tipo)" :disabled="tipo.numProjects === 0">
                  Ver Proyectos
                </button>
              </td>
              <td class="actions">
                <button class="action-btn config" title="Editar" @click="() => handleEdit(tipo.id)">
                </button>
                <button class="action-btn reject" title="Eliminar" @click="() => handleDelete(tipo.id)">
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

      <button class="floating-action-button" @click="showCreateModal = true">
        <p>Crear Tipo de Proyecto</p>
        <span class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        </span>
      </button>

    <EditProjectType
      v-if="showEditModal"
      :id="selectedType.id"
      :name="selectedType.name"
      @close="onCloseModal"
      @save="onSave"
    />

    <CreateProjectTypeForm
      v-if="showCreateModal"
      :visible="showCreateModal"
      @close="handleCloseCreateModal"
    />
  </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue';
import EditProjectType from '@/components/project-type/EditProjectType.vue';
import CreateProjectTypeForm from '@/components/project-type/CreateProjectTypeForm.vue';
import { getAllProjects } from '@/services/projectService';
import { createType, deleteType, getAllTypes, updateType } from '@/services/typeService';
import { useNotificationStore } from '@/store/notifications';
import { useAuthStore } from '@/store/auth';
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router'; // 1. Importar useRouter

const router = useRouter(); // 2. Obtener instancia del router
const authStore = useAuthStore();
const emit = defineEmits(['view-tipo', 'delete-tipo', 'ver-proyectos']);
const notification = useNotificationStore();
const goToHome = () => { // 1. Crear la función de navegación
  router.push({ name: 'home' });
};

// Estado reactivo
const searchTerm = ref('');
const tiposProyectos = ref([]);
const loading = ref(true);
const showEditModal = ref(false);
const showCreateModal = ref(false);
const selectedType = ref(null);

const fetchProjectTypes = async () => {
  loading.value = true;
  try {
    const [projectsResponse, typesResponse] = await Promise.all([
      getAllProjects(),
      getAllTypes()
    ]);

    const projects = Array.isArray(projectsResponse) ? projectsResponse : [];
    const projectTypes = Array.isArray(typesResponse.data) ? typesResponse.data : [];

    const projectCountByType = projects.reduce((acc, project) => {
      acc[project.typeId] = (acc[project.typeId] || 0) + 1;
      return acc;
    }, {});

    tiposProyectos.value = projectTypes.map(type => ({
      ...type,
      numProjects: projectCountByType[type.id] || 0
    }));

  } catch (error) {
    console.error("Error al cargar los tipos de proyecto:", error);
    tiposProyectos.value = [];
    notification.show("No se pudieron cargar los datos.", "error");
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  authStore.initializeAuth();
  fetchProjectTypes();
});

const filteredTipos = computed(() => {
  if (!searchTerm.value) {
    return tiposProyectos.value;
  }
  const searchLower = searchTerm.value.toLowerCase();
  return tiposProyectos.value.filter(tipo =>
    tipo.name.toLowerCase().includes(searchLower)
  );
});

const handleVerProyectos = (tipo) => {
  // 3. Navegar a la lista de proyectos con el typeId en la URL
  router.push({
    name: 'projects-list',
    query: { typeId: tipo.id }
  });
};

const handleEdit = (id) => {
  selectedType.value = tiposProyectos.value.find(t => t.id === id);
  showEditModal.value = true;
};

const handleDelete = async (id) => {
  if (confirm("¿Seguro que quieres eliminar este tipo de proyecto?")) {
    try {
      await deleteType(id);
      notification.show("Eliminado exitosamente");
      fetchProjectTypes();
    } catch (error) {
      console.error(error);
      notification.show("Error al eliminar el tipo de proyecto.", "error");
    }
  }
};

const onCloseModal = () => {
  showEditModal.value = false;
  selectedType.value = null;
};

const onSave = async (updatedProjectType) => {
  try {
    await updateType(updatedProjectType);
    notification.show("Actualizado correctamente");
    showEditModal.value = false;
    selectedType.value = null;
    fetchProjectTypes();
  } catch (error) {
    console.error(error);
    notification.show("Error al actualizar.", "error");
  }
};

const handleCloseCreateModal = ({ created }) => {
  showCreateModal.value = false;
  if (created) {
    fetchProjectTypes();
  }
};
</script>

<style scoped>
.tipos-proyectos-container { padding: 20px; background-color: #f5f5f5; min-height: 100vh; }
.header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-direction: column;

  @media (width >= 480px){
    justify-content: space-between;
    flex-direction: row;
    gap: 2rem;
  }
}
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

.title { font-size: 24px; font-weight: bold; color: #333; margin: 0; }
.header-controls { display: flex; gap: 1rem; align-items: center; }
.search-container { position: relative; }
.search-input { padding: 8px 12px; border: 1px solid #ddd; border-radius: 20px; font-size: 14px; width: 200px; outline: none; }
.table-container { background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.tipos-proyectos-table { width: 100%; border-collapse: collapse; }
.tipos-proyectos-table th { background-color: #f8f9fa; padding: 12px; text-align: center; font-weight: 600; color: #495057; border-bottom: 2px solid #dee2e6; }
.tipos-proyectos-table td { padding: 12px; border-bottom: 1px solid #dee2e6; vertical-align: middle; text-align: center; }
.tipos-proyectos-table tr:hover { background-color: #f8f9fa; }
.number-cell { text-align: center; font-weight: 600; color: #495057; }
.action-cell { text-align: center; }
.btn-ver-proyectos { padding: 6px 16px; background-color: #6c757d; color: white; border: none; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s; font-weight: 500; }
.btn-ver-proyectos:hover:not(:disabled) { background-color: #5a6268; transform: translateY(-1px); }
.btn-ver-proyectos:disabled { background-color: #adb5bd; cursor: not-allowed; opacity: 0.6; }
.actions { display: flex; gap: 8px; justify-content: center; }
.action-btn { padding: 0; border: none; border-radius: 50%; cursor: pointer; transition: all 0.2s ease; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; }
.action-btn:hover:not(:disabled) { transform: scale(1.1); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.action-btn::before { content: ''; width: 20px; height: 20px; background-size: contain; background-repeat: no-repeat; background-position: center; filter: brightness(0) invert(1); }
.action-btn.config { background-color: #6366f1; }
.action-btn.config:hover:not(:disabled) { background-color: #4f46e5; }
.action-btn.config::before { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17-.59-1.69-.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z'/%3E%3C/svg%3E"); }
.action-btn.reject { background-color: #ef4444; }
.action-btn.reject:hover:not(:disabled) { background-color: #dc2626; }
.action-btn.reject::before { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z'/%3E%3C/svg%3E"); }

.btn.btn-primary { padding: 8px 16px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; transition: all 0.2s; background-color: #007bff; color: white; }
.btn.btn-primary:hover { background-color: #0056b3; }

.loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; background-color: #fff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
.spinner { width: 48px; height: 48px; border: 5px solid #f3f3f3; border-top: 5px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.loading-text { font-size: 1rem; font-weight: 500; color: #4A5568; }
</style>
