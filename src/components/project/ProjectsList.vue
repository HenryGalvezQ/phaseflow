<!-- src/components/project/ProjectsList.vue -->
<template>
  <div>
    <div v-if="!projects || projects.length === 0" class="empty-state">
      <svg class="empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
      </svg>
      <p class="empty-title">No tienes proyectos aprobados</p>
      <p class="empty-subtitle">Tus proyectos aparecerán aquí una vez que tu solicitud sea aprobada por un administrador.</p>
    </div>

    <div v-else class="projects-grid">
      <router-link
        v-for="project in projects"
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
          <div class="education-icon-container">
            <svg class="education-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
        </div>

        <div class="project-content">
          <h3 class="project-title">
            {{ project.name }}
          </h3>
          <p v-if="project.description" class="project-description">
            {{ project.description }}
          </p>
          <div class="project-meta">
            <div class="project-type">
              <svg class="type-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
              </svg>
              <span>Proyecto</span>
            </div>
          </div>
          <div class="project-footer">
            <div class="project-status">
              <svg class="status-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>{{ project.status || 'En progreso' }}</span>
            </div>
            <span class="view-more-link">
              Ver más
            </span>
          </div>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

defineProps({
  projects: {
    type: Array,
    default: () => []
  },
  refreshSignal: {
    type: Number,
    default: 0
  }
});

const getProjectBackground = (projectId) => {
  const backgrounds = [
    'bg-gradient-to-br from-gray-300 to-gray-400',
    'bg-gradient-to-br from-purple-400 to-purple-600',
    'bg-gradient-to-br from-blue-400 to-blue-600',
    'bg-gradient-to-br from-green-400 to-green-600',
    'bg-gradient-to-br from-red-400 to-red-600',
    'bg-gradient-to-br from-yellow-400 to-yellow-600',
    'bg-gradient-to-br from-indigo-400 to-indigo-600'
  ];
  return backgrounds[(projectId - 1) % backgrounds.length];
};
</script>

<style scoped>
/* Estados de carga */
.loading-container {
  @apply text-center py-8;
}

.loading-spinner {
  @apply animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-4;
}

.loading-text {
  @apply text-gray-500;
}

/* Estado vacío */
.empty-state {
  @apply text-center py-8;
}

.empty-icon {
  @apply mx-auto h-12 w-12 text-gray-400 mb-4;
}

.empty-title {
  @apply text-gray-500 text-lg;
}

.empty-subtitle {
  @apply text-gray-400 text-sm mt-2;
}

/* Grid de proyectos */
.projects-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6;
}

/* Tarjeta de proyecto */
.project-card {
  @apply bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer;
}

/* Header del proyecto */
.project-header {
  @apply h-32 relative overflow-hidden;
}

.project-background {
  @apply w-full h-full;
}

.pattern-overlay {
  @apply absolute inset-0 opacity-20;
}

.pattern-content {
  @apply w-full h-full flex items-center justify-center;
}

.pattern-shape {
  @apply transform rotate-45 w-16 h-16 border-2 border-white;
}

.education-icon-container {
  @apply absolute top-4 right-4 bg-white bg-opacity-90 rounded-lg p-2;
}

.education-icon {
  @apply w-6 h-6 text-gray-700;
}

/* Contenido del proyecto */
.project-content {
  @apply p-6;
}

.project-title {
  @apply text-lg font-semibold text-gray-900 mb-3 line-clamp-2;
}

.project-description {
  @apply text-sm text-gray-600 mb-4 line-clamp-2;
}

.project-meta {
  @apply flex items-center justify-between text-sm text-gray-600 mb-4;
}

.project-type {
  @apply flex items-center space-x-2;
}

.type-icon {
  @apply w-4 h-4;
}

/* Footer del proyecto */
.project-footer {
  @apply flex items-center justify-between;
}

.project-status {
  @apply flex items-center space-x-2 text-sm text-gray-500;
}

.status-icon {
  @apply w-4 h-4;
}

.view-more-link {
  @apply text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors;
}

/* Utilidad para truncar texto */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
