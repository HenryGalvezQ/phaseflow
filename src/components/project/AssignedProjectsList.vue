<!-- src/components/project/AssignedProjectsList.vue -->
<template>
  <div>
    <ProjectFilterBar
      :projects="projects"
      :is-admin-view="false"
      @update-filtered-projects="handleUpdateFilteredProjects"
    />

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p class="loading-text">Cargando proyectos asignados...</p>
    </div>

    <div v-else-if="filteredProjects.length === 0" class="empty-state">
      <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
      </svg>
      <p class="empty-title">No se encontraron proyectos asignados</p>
      <p class="empty-subtitle">Actualmente no tienes tareas en ningún proyecto.</p>
    </div>

    <div v-else class="projects-grid">
      <router-link
        v-for="project in filteredProjects"
        :key="project.id"
        :to="{ name: 'project-detail', params: { id: project.id } }"
        class="project-card"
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

          <p class="project-description-simplified">
            {{ project.description }}
          </p>

          <div class="project-footer">
            <div class="project-status">
              <svg class="status-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{{ project.status || 'En progreso' }}</span>
            </div>
            <span class="view-more-link">Ver más</span>
          </div>
        </div>

        <div class="notification-badge-wrapper" v-if="project.notificationCount">
          <NotificationBadge
          class="z-40 relative"
          :count="project.notificationCount"
        />
        </div>
      </router-link>
     </div>
  </div>
</template>

<script setup>
import { useProjectStore } from '@/store/project';
import { ref } from 'vue';
import NotificationBadge from '../ui/NotificationBadge.vue';
import ProjectFilterBar from './ProjectFilterBar.vue';

const {projects} =  useProjectStore()

const filteredProjects = ref([]);
const loading = ref(false);


defineProps({
  refreshSignal: { type: Number, default: 0 },
});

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


// onMounted(fetchAssignedProjects);
// watch(() => props.refreshSignal, fetchAssignedProjects);
</script>

<style scoped>
/* Estilos generales (loading, empty, grid) */
.loading-container, .empty-state {
  text-align: center;
  padding: 4rem;
  color: #6b7280;
}
.loading-spinner {
  border: 4px solid #e5e7eb;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.empty-icon {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  color: #9ca3af;
}
.empty-title {
  font-size: 1.25rem;
  font-weight: 500;
  color: #111827;
}
.empty-subtitle {
  margin-top: 0.5rem;
}
.projects-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;

  @media (width >= 480px) {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  }

}

/* Estilos de la tarjeta de proyecto */
.project-card {
  position: relative;
  background-color: white;
  border-radius: 0.75rem;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
}
.project-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}
.project-header {
  position: relative;
  height: 120px;
}
.project-background {
  width: 100%;
  height: 100%;
}
.pattern-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;utf8,<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z" fill-opacity="0.1" fill="white"/></svg>');
}
.project-content {
  padding: 1rem;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.project-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.project-description-simplified {
  font-size: 0.9rem;
  color: #4b5563;
  margin-bottom: 1rem;
  flex-grow: 1;
  line-height: 1.5;
}
.project-footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
  margin-top: auto; /* Empuja el footer hacia abajo */
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.project-status {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: #374151;
}
.status-icon {
    width: 1rem;
    height: 1rem;
}
.view-more-link {
  color: #3b82f6;
  font-weight: 500;
}

.notification-badge-wrapper {
  position: absolute;
  top: 16px;
  right: 16px;
}

/* Colores de fondo */
.bg-gradient-to-br.from-gray-300.to-gray-400 { background-image: linear-gradient(to bottom right, #d1d5db, #9ca3af); }
.bg-gradient-to-br.from-purple-400.to-purple-600 { background-image: linear-gradient(to bottom right, #c084fc, #9333ea); }
.bg-gradient-to-br.from-blue-400.to-blue-600 { background-image: linear-gradient(to bottom right, #60a5fa, #2563eb); }
.bg-gradient-to-br.from-green-400.to-green-600 { background-image: linear-gradient(to bottom right, #4ade80, #16a34a); }
.bg-gradient-to-br.from-red-400.to-red-600 { background-image: linear-gradient(to bottom right, #f87171, #dc2626); }
.bg-gradient-to-br.from-yellow-400.to-yellow-600 { background-image: linear-gradient(to bottom right, #facc15, #ca8a04); }
.bg-gradient-to-br.from-indigo-400.to-indigo-600 { background-image: linear-gradient(to bottom right, #818cf8, #4f46e5); }
</style>
