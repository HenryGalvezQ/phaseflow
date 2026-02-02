<!-- src/components/project/ManageProjectsList.vue -->
<template>
  <div>
    <ProjectFilterBar
      :projects="projects"
      :institutions="institutions"
      :specialties="specialties"
      :types="types"
      :is-admin-view="true"
      @update-filtered-projects="handleUpdateFilteredProjects"
    />

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p class="loading-text">Cargando proyectos...</p>
    </div>

    <div v-else-if="filteredProjects.length === 0" class="empty-state">
      <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
      </svg>
      <p class="empty-title">No se encontraron proyectos</p>
      <p class="empty-subtitle">Intenta ajustar tus criterios de búsqueda o filtro.</p>
    </div>

    <div v-else class="projects-grid">
      <router-link
        v-for="project in filteredProjects"
        :key="project.id"
        :to="{ name: 'project-detail', params: { id: project.id } }"
        class="project-card"
        @mouseenter="hoveredProjectId = project.id"
        @mouseleave="hoveredProjectId = null"
      >
        <!-- Agregar NotificationBadge -->
        <NotificationBadge :count="taskNotificationCounts[project.id] || 0" />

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
                <span class="value">{{ project.clientName }}</span>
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
  </div>
</template>

<script setup>
/* ------------------------------------------------------------------ */
/* IMPORTS Y REACTIVOS BÁSICOS                                        */
/* ------------------------------------------------------------------ */
import { ref, watch, onMounted } from 'vue';
import { getAllProjects } from '@/services/projectService';
import { getAllClients } from '@/services/clientService';
import { getAllInstitutions } from '@/services/institutionService';
import { getAllSpecialties }   from '@/services/specialtyService';
import { getAllTypes }         from '@/services/typeService';
import ProjectFilterBar        from './ProjectFilterBar.vue';
import NotificationBadge       from '@/components/ui/NotificationBadge.vue';
import { getProjectsWithTasksInReviewDetails } from '@/services/notificationService';


const hoveredProjectId = ref(null);

const institutions = ref([]);
const specialties = ref([]);
const types        = ref([]);
const projects          = ref([]); // lista completa
const filteredProjects  = ref([]); // llega del hijo
const loading           = ref(false);
const taskNotificationCounts = ref({}); // Contador de tareas en revisión por proyecto

const props = defineProps({
  refreshSignal: { type: Number, default: 0 },
});

/* ------------------------------------------------------------------ */
/* MANEJADORES DE EVENTOS DEL HIJO                                    */
/* ------------------------------------------------------------------ */
const handleUpdateFilteredProjects = (list) => {
  filteredProjects.value = list;
};

/* ------------------------------------------------------------------ */
/* UTILITARIO PARA COLORES DE FONDO                                   */
/* ------------------------------------------------------------------ */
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
/* ------------------------------------------------------------------ */
/* CARGA Y ENRIQUECIMIENTO DE DATOS                                   */
/* ------------------------------------------------------------------ */
async function fetchAllDataAndEnrichProjects() {
  loading.value = true;
  try {

    const [
      projectsData,
      clientsData,
      institutionsData,
      specialtiesData,
      typesData,
      notificationCounts,
    ] = await Promise.all([
      getAllProjects(),
      getAllClients(),
      getAllInstitutions(),
      getAllSpecialties(),
      getAllTypes(),
      getProjectsWithTasksInReviewDetails(),
    ]);

    // Extraer datos de las respuestas
    institutions.value = institutionsData.data;
    specialties.value  = specialtiesData.data;
    types.value        = typesData.data;
    taskNotificationCounts.value = notificationCounts;

    // Crear mapas para enriquecer datos
    const clientMap = new Map(clientsData.map(c => [c.id, c]));
    const typeMap   = new Map(types.value.map(t => [t.id, t.name]));

    // Enriquecer proyectos con datos relacionados
    projects.value = projectsData.map(p => {
      const client = clientMap.get(p.clientId);

      const institutionNames = p.institutions?.map(inst => inst.name).join(', ') || 'No asignada';
      const specialtyNames = p.specialties?.map(spec => spec.name).join(', ') || 'No asignada';

      const institutionIds = p.institutions?.map(inst => inst.id) || [];
      const specialtyIds = p.specialties?.map(spec => spec.id) || [];

      return {
        ...p,
        clientName: client ? `${client.user.firstName} ${client.user.lastName}` : 'Desconocido',
        institutionName: institutionNames,
        specialtyName: specialtyNames,
        typeName: typeMap.get(p.typeId) || 'No asignado',
        institutionIds,
        specialtyIds,
        institutionId: institutionIds[0] || null,
        specialtyId: specialtyIds[0] || null,
      };
    });
    console.log('Contadores de notificaciones cargados:', taskNotificationCounts.value);
  } catch (err) {
    console.error('Error cargando datos:', err);
  } finally {
    loading.value = false;
  }
}

onMounted(fetchAllDataAndEnrichProjects);
watch(() => props.refreshSignal, fetchAllDataAndEnrichProjects);
</script>

<style scoped>
/* (mantén todos tus estilos tal cual; no se modifican para esta parte) */
.loading-container,.empty-state{text-align:center;padding:2rem 0;color:#6b7280}
.loading-spinner{animation:spin 1s linear infinite;border-radius:50%;height:2rem;width:2rem;border-top-color:transparent;border-right-color:transparent;border-width:2px;border-style:solid;border-color:#4f46e5;margin:0 auto 1rem}
.empty-icon{margin:0 auto 1rem;height:3rem;width:3rem;color:#9ca3af}
.empty-title{font-size:1.125rem;font-weight:500}
.empty-subtitle{font-size:.875rem;margin-top:.25rem}
.projects-grid{display:grid;grid-template-columns:repeat(1,1fr);gap:1.5rem;align-items:start}
@media(min-width:768px){.projects-grid{grid-template-columns:repeat(2,1fr)}}
@media(min-width:1024px){.projects-grid{grid-template-columns:repeat(3,1fr)}}
.project-card{background:#fff;border-radius:.5rem;box-shadow:0 1px 3px rgba(0,0,0,.1);border:1px solid #e5e7eb;overflow:hidden;transition:box-shadow .3s;position:relative}
.project-card:hover{box-shadow:0 4px 12px rgba(0,0,0,.15)}
.project-header{height:8rem;position:relative;overflow:hidden}
.project-background{width:100%;height:100%}
.pattern-overlay{position:absolute;inset:0;opacity:.2}
.project-content{padding:1rem}
.project-title{font-size:1.125rem;font-weight:600;color:#111827;margin-bottom:.75rem}
.project-meta-container{padding-top:.75rem;border-top:1px solid #e5e7eb}
.visible-details {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;

  @media (width >= 780px) {
    flex-direction: row;
  }
}
.meta-item{display:flex;align-items:baseline;flex-wrap:wrap}
.label{font-size:.875rem;color:#6b7280;font-weight:500;margin-right:.5rem}
.value{font-size:.875rem;color:#1f2937;font-weight:500}
.extended-details{max-height:0;opacity:0;overflow:hidden;transition:max-height .5s,opacity .4s,margin-top .5s;margin-top:0}
.extended-details.details-visible{max-height:15rem;opacity:1;margin-top:1rem}
.project-description-extended{font-size:.875rem;color:#4b5563;margin-bottom:1rem;grid-column:1/-1}
.extended-meta-grid{display:flex;flex-direction:column;gap:.5rem}
.project-footer{margin-top:1rem;text-align:right}
.view-more-link{color:#4f46e5;font-weight:500;font-size:.875rem}
</style>
