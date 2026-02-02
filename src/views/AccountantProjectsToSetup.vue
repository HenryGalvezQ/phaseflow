<template>
  <AppLayout>
    <RouterLink to="/" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Volver a la Gestión
    </RouterLink>
    <ProjectFilterBar
      :projects="unconfiguredProjects"
      :institutions="institutions"
      :specialties="specialties"
      :types="types"
      :is-admin-view="false"
      @update-filtered-projects="handleUpdateFilteredProjects"
    />

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p class="loading-text">Cargando filtros...</p>
    </div>

    <div v-else-if="filteredProjects.length === 0" class="empty-state">
      <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
      </svg>
      <p class="empty-title">No se encontraron proyectos</p>
      <p class="empty-subtitle">No hay proyectos sin configurar que coincidan con los criterios actuales.</p>
    </div>

    <div v-else class="projects-grid">
      <router-link
        v-for="project in filteredProjects"
        :key="project.id"
        :to="{ name: 'project-detail', params: { id: project.id }, query: { context: props.viewType } }"
        class="project-card"
        @mouseenter="hoveredProjectId = project.id"
        @mouseleave="hoveredProjectId = null"
      >
        <div class="project-header">
          <div
            class="project-background"
            :class="getProjectBackground(project.id)"
          >
            <div class="pattern-overlay">
              <div class="pattern-content">
                 <div class="pattern-shape"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="project-content">
          <h3 class="project-title">{{ project.name }}</h3>

          <div class="project-meta-container">
             <div class="visible-details">
              <div class="meta-item">
                <span class="label">Cliente:</span>
                <span class="value">
                  {{ project.client
                  ? `${project.client.user.firstName} ${project.client.user.lastName}`
                  : 'Cargando...' }}
                </span>
              </div>
              <div class="meta-item">
                <span class="label">Estado:</span>
                <span class="value">{{ project.status || 'No definido' }}</span>
              </div>
            </div>

            <div
              class="extended-details"
              :class="{ 'details-visible': hoveredProjectId === project.id }"
            >
              <p
                v-if="project.description"
                class="project-description-extended"
              >
                {{ project.description }}
              </p>
              <div class="extended-meta-grid">
                  <div class="meta-item">
                    <span class="label">Institución:</span>
                    <span class="value">{{ project.institutionName }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="label">Especialidad:</span>
                    <span class="value">{{ project.specialtyName }}</span>
                  </div>
                  <div class="meta-item full-width">
                    <span class="label">Tipo de Proyecto:</span>
                    <span class="value">{{ project.typeName }}</span>
                  </div>
              </div>
            </div>
          </div>

          <div class="project-footer">
            <span class="view-more-link">Ver más</span>
          </div>
        </div>
      </router-link>
     </div>
  </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue';
import ProjectFilterBar from '@/components/project/ProjectFilterBar.vue';
import { getClientById } from '@/services/clientService';
import { getAllInstitutions } from '@/services/institutionService';
import { getAllPhases } from '@/services/phaseService';
import { getAllProjects } from '@/services/projectService';
import { getAllSpecialties } from '@/services/specialtyService';
import { getAllTypes } from '@/services/typeService';
import { useNotificationStore } from '@/store/notifications';
import { onMounted, ref } from 'vue';

const hoveredProjectId = ref(null);
const institutions = ref([]);
const specialties = ref([]);
const types = ref([]);
const filteredProjects = ref([]);
const loading = ref(false);
const notify = useNotificationStore();

const unconfiguredProjects = ref([]);

const props = defineProps({
  viewType: {
    type: String,
    required: true
  }
});

const getUnconfiguredProjects = async () => {
  try {
    loading.value = true
    const [projectsData, phasesData] = await Promise.all([
      getAllProjects(),
      getAllPhases()
    ]);

    const phasesByProjectId = phasesData.reduce((acc, phase) => {
      if (!acc[phase.projectId]) acc[phase.projectId] = [];
      acc[phase.projectId].push(phase);
      return acc;
    }, {});

    // Filtrar solo proyectos NO configurados
    unconfiguredProjects.value = projectsData.filter(project => {
      const projectPhases = phasesByProjectId[project.id] || [];

      // No tiene fases = no configurado
      if (projectPhases.length === 0) {
        return false;
      }

      // Al menos una fase sin monto = no configurado
      return projectPhases.some(phase => phase.amount <= 0);
    });

     // Obtener y agregar el cliente a cada proyecto no configurado
    const projectsWithClients = await Promise.all(
      unconfiguredProjects.value.map(async (project) => {
        const client = await getClientById(project.clientId);
        project.client = client;
        return project;
      })
    );

    unconfiguredProjects.value = projectsWithClients;
    filteredProjects.value = [...unconfiguredProjects.value];

  } catch (err) {
    console.error("Error loading unconfigured projects:", err);
    notify.show("Error al cargar proyectos sin configurar.", "error");
  }finally{
    loading.value = false
  }
};

const handleUpdateFilteredProjects = (list) => {
  filteredProjects.value = list;
};

const getProjectBackground = (projectId) => {
  const variants = [
    'bg-gradient-to-br from-gray-300 to-gray-400',
    'bg-gradient-to-br from-purple-400 to-purple-600',
    'bg-gradient-to-br from-blue-400 to-blue-600',
    'bg-gradient-to-br from-green-400 to-green-600',
    'bg-gradient-to-br from-red-400 to-red-600',
    'bg-gradient-to-br from-yellow-400 to-yellow-600',
    'bg-gradient-to-br from-indigo-400 to-indigo-600',
  ];
  return variants[(projectId - 1) % variants.length];
};

async function fetchAuxiliaryData() {
  loading.value = true;
  try {
    const [
      institutionsData,
      specialtiesData,
      typesData,
    ] = await Promise.all([
      getAllInstitutions(),
      getAllSpecialties(),
      getAllTypes(),
    ]);
    institutions.value = institutionsData.data;
    specialties.value = specialtiesData.data;
    types.value = typesData.data;
  } catch (err) {
    console.error('Error cargando datos auxiliares para la lista:', err);
    notify.show('Ocurrió un error al cargar los filtros.', 'error');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  getUnconfiguredProjects();
  fetchAuxiliaryData();
});
</script>

<style scoped>
.loading-container, .empty-state {
  text-align: center;
  padding: 2rem 0;
  color: #6b7280;
}
.loading-spinner {
  animation: spin 1s linear infinite;
  border-radius: 50%;
  height: 2rem;
  width: 2rem;
  border-top-color: transparent;
  border-right-color: transparent;
  border-width: 2px;
  border-style: solid;
  border-color: #4f46e5;
  margin: 0 auto 1rem;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.empty-icon {
  margin: 0 auto 1rem;
  height: 3rem;
  width: 3rem;
  color: #9ca3af;
}
.empty-title {
  font-size: 1.125rem;
  font-weight: 500;
}
.empty-subtitle {
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
.projects-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1.5rem;
  align-items: start;
}
@media (min-width: 768px) {
  .projects-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 1024px) {
  .projects-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.project-card {
  background-color: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}
.project-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.project-header {
  height: 8rem;
  position: relative;
  overflow: hidden;
}
.project-background {
  width: 100%;
  height: 100%;
}
.pattern-overlay {
  position: absolute;
  inset: 0;
  opacity: 0.2;
}
.project-content {
  padding: 1rem;
}
.project-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.75rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.project-meta-container {
  padding-top: 0.75rem;
  border-top: 1px solid #e5e7eb;
  min-height: 110px;
}
.visible-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.meta-item {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
}
.label {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
  margin-right: 0.5rem;
}
.value {
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 500;
}
.extended-details {
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  transition: max-height 0.5s ease, opacity 0.4s ease, margin-top 0.5s ease;
  margin-top: 0;
}
.project-card:hover .extended-details {
  max-height: 15rem;
  opacity: 1;
  margin-top: 1rem;
}
.project-card:hover .visible-details {
  display: none;
}
.project-description-extended {
  font-size: 0.875rem;
  color: #4b5563;
  margin-bottom: 1rem;
  grid-column: 1 / -1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.extended-meta-grid {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.project-footer {
  margin-top: 1rem;
  text-align: right;
}
.view-more-link {
  color: #4f46e5;
  font-weight: 500;
  font-size: 0.875rem;
}
</style>
