<template>
  <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-8 animate-fadeIn border border-gray-200">
    <div class="flex items-center gap-2 mb-4">
      <!-- Icono Reloj -->
      <svg class="h-6 w-6 text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <h2 class="text-xl font-bold text-gray-800">Proyectos Configurados con Pagos Pendientes</h2>
    </div>

    <div v-if="loading" class="text-center py-6">
      <svg class="mx-auto h-8 w-8 animate-spin text-orange-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p class="mt-2 text-sm text-gray-500">Cargando proyectos...</p>
    </div>

    <div v-else-if="projects.length === 0" class="text-center py-6 text-gray-500">
      <svg class="mx-auto h-10 w-10 text-gray-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
      </svg>
      No hay proyectos configurados con pagos pendientes en este momento.
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[600px]">
        <thead>
          <tr class="border-b-2 border-gray-200 bg-gray-50">
            <th class="th text-left">Proyecto</th>
            <th class="th text-left">Cliente</th>
            <th class="th text-left">Fases Pendientes</th>
            <th class="th text-right">Total Pendiente</th>
            <th class="th text-center">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in projects" :key="project.projectId" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            <td class="td font-medium text-gray-800">{{ project.project?.name }}</td>
            <td class="td text-gray-600">{{ project.project?.client?.user.firstName + project?.project?.client?.user.lastName  }}</td>
            <td class="td">
              <div class="space-y-1.5">
                <div v-for="(fase, idx) in project.pendingFases" :key="idx" class="text-xs text-gray-700 bg-orange-50 border border-orange-100 rounded px-2 py-1">
                  <span class="font-medium text-orange-700">{{ fase.name }}</span>
                  <span class="text-gray-400 mx-1">•</span>
                  <span>Vence: {{ formatDate(fase.endDate) }}</span>
                  <span class="text-gray-400 mx-1">•</span>
                  <span class="font-semibold">{{ formatCurrency(fase.amount) }}</span>
                </div>
              </div>
            </td>
            <td class="td text-right font-bold text-orange-600">
              {{ formatCurrency(project.totalPending) }}
            </td>
            <td class="td text-center">
              <button
                @click="navigateToProject(project.projectId)"
                class="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Ver Proyecto
                <!-- Icono ExternalLink -->
                <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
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

console.log('PENDING_ADSADSA',props);


const router = useRouter();

const navigateToProject = (projectId) => {
  router.push({ name: 'project-detail', params: { id: projectId } });
};

const formatCurrency = (value) => {
  if (typeof value !== 'number') return 'S/ 0.00';
  return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};
</script>

<style scoped>
/* Estilos generales para tabla (basados en OverdueProjectsTable) */
.th {
  @apply py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider;
}
.td {
  @apply py-3 px-4 text-sm text-gray-700 align-top; /* align-top es útil para la lista de fases */
}
.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
/* Asegúrate que los estilos base de Tailwind estén aplicados globalmente */
</style>
