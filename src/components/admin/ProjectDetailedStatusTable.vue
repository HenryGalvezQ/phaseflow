<template>
  <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-8 animate-fadeIn border border-gray-200">
    <div class="flex items-center gap-2 mb-4">
      <svg class="h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 19.5h16.5m-16.5 0a2.25 2.25 0 0 1-2.25-2.25V6.75A2.25 2.25 0 0 1 3.75 4.5h16.5a2.25 2.25 0 0 1 2.25 2.25v10.5A2.25 2.25 0 0 1 18.25 19.5m-16.5 0v-2.625m16.5 0v-2.625m0 0v-4.5m0 4.5v-4.5m0 0v-4.5m-16.5 4.5v-4.5m16.5 0v-4.5M3.75 4.5v-2.25A2.25 2.25 0 0 1 6 0h12a2.25 2.25 0 0 1 2.25 2.25v2.25" />
      </svg>
      <h2 class="text-xl font-bold text-gray-800">{{ tableTitle }}</h2>
    </div>

    <div v-if="loading" class="text-center py-10">
      <svg class="mx-auto h-8 w-8 animate-spin text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p class="mt-2 text-sm text-gray-500">Cargando proyectos...</p>
    </div>

    <div v-else-if="error" class="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-center">
      <p><strong>Error:</strong> {{ error }}</p>
    </div>

    <div v-else-if="filteredProjects.length === 0" class="text-center py-10 text-gray-500">
      <svg class="mx-auto h-10 w-10 text-gray-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
      </svg>
      <p class="font-semibold">No se encontraron proyectos</p>
      <p class="text-sm">No hay proyectos que coincidan con el estado "{{ getStatusLabel(filterStatus) }}".</p>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[1000px]">
        <thead>
          <tr class="border-b-2 border-gray-200 bg-gray-50">
            <th class="th text-left">Proyecto / Cliente</th>
            <th class="th text-center">Estado</th>
            <th class="th text-center">Progreso</th>
            <th class="th text-center">Desglose de Tareas</th>
            <th class="th text-left">Deadline</th>
            <th class="th text-center">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in filteredProjects" :key="project.projectId" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            
            <td class="td font-medium text-gray-800">
              <div class="font-bold text-gray-900">{{ project.projectName }}</div>
              <div class="text-xs text-gray-500">{{ project.clientName }}</div>
            </td>
            
            <td class="td text-center">
              <span class="status-badge" :class="getStatusClass(project.statusLabel)">
                {{ getStatusLabel(project.statusLabel) }}
              </span>
              <div v-if="project.overdue" class="text-xs text-red-600 font-medium mt-1">Vencido</div>
            </td>
            
            <td class="td">
              <div class="flex items-center gap-2">
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                  <div class="h-2.5 rounded-full" :class="getProgressClass(project.progressPercent)" :style="{ width: `${project.progressPercent}%` }"></div>
                </div>
                <span class="text-sm font-semibold text-gray-700">{{ project.progressPercent }}%</span>
              </div>
            </td>
            
            <td class="td text-center">
              <div class="flex justify-center gap-2 flex-wrap text-xs">
                <span class="task-badge bg-gray-100 text-gray-700">Total: <strong>{{ project.tasks.total }}</strong></span>
                <span class="task-badge bg-blue-100 text-blue-700">Asig: <strong>{{ project.tasks.assigned }}</strong></span>
                <span class="task-badge bg-yellow-100 text-yellow-700">Prog: <strong>{{ project.tasks.inProgress }}</strong></span>
                <span class="task-badge bg-purple-100 text-purple-700">Rev: <strong>{{ project.tasks.inReview }}</strong></span>
                <span class="task-badge bg-green-100 text-green-700">Done: <strong>{{ project.tasks.done }}</strong></span>
              </div>
            </td>
            
            <td class="td text-left">
              <div class="text-sm font-medium text-gray-700">{{ formatDate(project.deadline) }}</div>
              <div class="text-xs font-semibold" :class="getDeadlineClass(project.daysToDeadline)">
                {{ getDeadlineText(project.daysToDeadline) }}
              </div>
            </td>
            
            <td class="td text-center">
              <button
                @click="navigateToProject(project.projectId)"
                class="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Ver Proyecto
                <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-4.5 0V6A2.25 2.25 0 0 0 13.5 3.75h-3a2.25 2.25 0 0 0-2.25 2.25v1.5m5.25 0l-3 3m0 0l-3-3m3 3V6" />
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
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { getAdminDetailedProjects } from '@/services/dashboardService';
import { useNotificationStore } from '@/store/notifications';

const props = defineProps({
  filterStatus: { type: String, required: true }
});

const router = useRouter();
const notify = useNotificationStore();
const allProjects = ref([]);
const loading = ref(true);
const error = ref(null);

// Filtra la lista completa de proyectos basado en el prop
const filteredProjects = computed(() => {
  if (!props.filterStatus) {
    return allProjects.value;
  }
  return allProjects.value.filter(p => p.statusLabel === props.filterStatus);
});

// Genera un título dinámico para la tabla
const tableTitle = computed(() => {
  return `Proyectos en estado: "${getStatusLabel(props.filterStatus)}"`;
});

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await getAdminDetailedProjects();
    allProjects.value = data || [];
  } catch (err) {
    console.error(err);
    error.value = err.message || 'No se pudieron cargar los proyectos.';
    notify.show(error.value, 'error');
  } finally {
    loading.value = false;
  }
});

const navigateToProject = (projectId) => {
  router.push({ name: 'project-detail', params: { id: projectId } });
};

// --- Funciones de formato ---

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

const getStatusLabel = (status) => {
  const labels = {
    ON_TIME: 'En Tiempo',
    AT_RISK: 'En Riesgo',
    DELAYED: 'Retrasado',
    COMPLETED: 'Completado'
  };
  return labels[status] || 'Desconocido';
};

const getStatusClass = (status) => {
  const classes = {
    ON_TIME: 'bg-green-100 text-green-700',
    AT_RISK: 'bg-yellow-100 text-yellow-700',
    DELAYED: 'bg-red-100 text-red-700',
    COMPLETED: 'bg-gray-100 text-gray-700'
  };
  return classes[status] || 'bg-gray-100 text-gray-700';
};

const getProgressClass = (progress) => {
  if (progress < 30) return 'bg-red-500';
  if (progress < 70) return 'bg-yellow-500';
  if (progress < 100) return 'bg-blue-500';
  return 'bg-green-500';
};

const getDeadlineClass = (days) => {
  if (days < 0) return 'text-red-600';
  if (days <= 7) return 'text-yellow-600';
  return 'text-green-600';
};

const getDeadlineText = (days) => {
  if (days < 0) return `Vencido hace ${Math.abs(days)} días`;
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence en 1 día';
  return `Vence en ${days} días`;
};
</script>

<style scoped>
/* Estilos para las clases de la tabla (th, td, badges) */
.th {
  @apply text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider;
}
.td {
  @apply py-4 px-4 text-sm text-gray-700;
}
.status-badge {
  @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
}
.task-badge {
  @apply inline-flex items-center px-2 py-0.5 rounded text-xs font-medium;
}

/* Animación para la aparición de la tabla */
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