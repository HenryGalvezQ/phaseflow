<template>
  <div class="bg-white rounded-lg shadow-lg p-6 mb-8 animate-fadeIn">
    <div class="flex items-center gap-2 mb-4">
      <!-- Icono de Alerta (usando SVG inline) -->
      <svg class="text-red-500 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <h2 class="text-xl font-bold text-gray-800">Proyectos Configurados con Fases Vencidas</h2>
    </div>
    <div v-if="loading" class="text-center py-4">
      <p>Cargando datos de fases vencidas...</p>
      <!-- Puedes añadir un spinner si lo deseas -->
    </div>
    <div v-else-if="projects.length === 0" class="text-center py-4 text-gray-600">
      <p>No hay proyectos configurados con fases vencidas en este momento.</p>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b-2 border-gray-200">
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Proyecto</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Cliente</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fase Vencida</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fecha Inicio Fase</th>
            <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fecha Fin Vencida</th>
            <th class="text-right py-3 px-4 text-sm font-semibold text-gray-700">Monto Fase</th>
            <th class="text-center py-3 px-4 text-sm font-semibold text-gray-700">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in projects" :key="`${project.projectId}-${project.overduePhase.id}`" class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-4 px-4 text-sm font-medium text-gray-800">{{ project.project?.name }}</td>
            <td class="py-4 px-4 text-sm text-gray-600">{{ project.project?.client?.user.firstName + project.project?.client?.user.lastName }}</td>
            <td class="py-4 px-4 text-sm text-red-600 font-medium">{{ project.overduePhase.name }}</td>
            <td class="py-4 px-4 text-sm text-gray-600">{{ formatDate(project.overduePhase.startDate) }}</td>
            <td class="py-4 px-4 text-sm text-red-600">{{ formatDate(project.overduePhase.endDate) }}</td>
            <td class="py-4 px-4 text-sm text-right font-semibold text-gray-800">
              S/ {{ formatCurrency(project.overduePhase.amount) }}
            </td>
            <td class="py-4 px-4 text-center">
              <button
                @click="navigateToProject(project.projectId)"
                class="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 transition-colors"
              >
                Ver Proyecto
                 <!-- Icono ExternalLink (SVG inline) -->
                <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const props = defineProps({
  projects: {
    type: Array,
    required: true,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
});

console.log('PROJECST_RECEVIVED',props.projects);


const router = useRouter();

const navigateToProject = (projectId) => {
  router.push({ name: 'project-detail', params: { id: projectId } });
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  // Ajuste para evitar problemas de zona horaria al crear el objeto Date
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatCurrency = (amount) => {
  return (amount || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
</script>

<style scoped>
/* Animación fadeIn similar al prototipo */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}
</style>
