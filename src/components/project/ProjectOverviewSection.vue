<!-- src/components/project/ProjectOverviewSection.vue -->
<template>
  <div class="mb-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-2 capitalize">Mis proyectos</h1>
    <p class="text-gray-600">Aquí encontrarás todos los proyectos que han sido aprobados y están listos para empezar.</p>
  </div>

  <div class="projects-list-container">
    <ProjectsList :projects="projects" :refreshSignal="refreshSignalCounter" />
  </div>
</template>

<script setup>
import ProjectsList from '@/components/project/ProjectsList.vue';
import { defineProps } from 'vue';

defineProps({
  projects: {
    type: Array,
    default: () => []
  },
  refreshSignalCounter: Number
});
</script>
