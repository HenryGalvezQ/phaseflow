<template>
  <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-8 animate-fadeIn border border-gray-200">
    <div class="flex items-center gap-2 mb-4">
      <svg class="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
      <h2 class="text-xl font-bold text-gray-800">Proyectos con Tareas Vencidas</h2>
    </div>

    <div v-if="loading" class="text-center py-10">
      <svg class="mx-auto h-8 w-8 animate-spin text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p class="mt-2 text-sm text-gray-500">Cargando tareas vencidas...</p>
    </div>

    <div v-else-if="error" class="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-center">
      <p><strong>Error:</strong> {{ error }}</p>
    </div>

    <div v-else-if="tasks.length === 0" class="text-center py-10 text-gray-500">
      <svg class="mx-auto h-10 w-10 text-gray-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p class="font-semibold">No hay tareas vencidas</p>
      <p class="text-sm">¡Excelente trabajo! Todas las tareas están al día.</p>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[1000px]">
        <thead>
          <tr class="border-b-2 border-gray-200 bg-gray-50">
            <th class="th text-left">Proyecto</th>
            <th class="th text-left">Cliente</th>
            <th class="th text-left">Tarea Vencida</th>
            <th class="th text-left">Asignado a</th>
            <th class="th text-center">Fecha Venc.</th>
            <th class="th text-center">Días</th>
            <th class="th text-center">Progreso</th>
            <th class="th text-center">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="task in tasks" :key="task.taskId" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            
            <td class="td max-w-[150px]">
              <div class="font-bold text-gray-900 truncate" :title="task.projectName">{{ task.projectName }}</div>
            </td>
            
            <td class="td max-w-[120px]">
              <div class="text-sm text-gray-600 truncate" :title="task.clientName">{{ task.clientName }}</div>
            </td>
            
            <td class="td max-w-[180px]">
              <div class="text-sm font-medium text-red-600 truncate" :title="task.taskName">{{ task.taskName }}</div>
            </td>
            
            <td class="td max-w-[120px]">
              <div class="text-sm text-gray-700 truncate" :title="task.assignedTo || 'Sin asignar'">{{ task.assignedTo || 'Sin asignar' }}</div>
            </td>
            
            <td class="td text-center whitespace-nowrap">
              <div class="text-xs font-medium text-gray-700">{{ formatDate(task.taskDueDate) }}</div>
            </td>
            
            <td class="td text-center whitespace-nowrap">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
                {{ task.overdueDays }}
              </span>
            </td>
            
            <td class="td">
              <div class="flex items-center gap-1.5">
                <div class="w-16 bg-gray-200 rounded-full h-2">
                  <div 
                    class="h-2 rounded-full transition-all duration-300" 
                    :class="getProgressClass(task.projectProgress)" 
                    :style="{ width: `${task.projectProgress}%` }"
                  ></div>
                </div>
                <span class="text-xs font-semibold text-gray-700">{{ task.projectProgress }}%</span>
              </div>
            </td>
            
            <td class="td text-center">
              <button
                @click="navigateToProject(task.projectId)"
                class="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-500 text-white text-xs font-medium rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                Ver
                <svg class="h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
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
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getOverdueTasks } from '@/services/dashboardService';
import { useNotificationStore } from '@/store/notifications';

const router = useRouter();
const notify = useNotificationStore();

const loading = ref(true);
const error = ref(null);
const tasks = ref([]);

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await getOverdueTasks();
    tasks.value = data || [];
  } catch (err) {
    console.error(err);
    error.value = err.message || 'No se pudieron cargar las tareas vencidas.';
    notify.show(error.value, 'error');
  } finally {
    loading.value = false;
  }
});

/**
 * Navega al detalle del proyecto
 */
const navigateToProject = (projectId) => {
  router.push({ name: 'project-detail', params: { id: projectId } });
};

/**
 * Formatea una fecha en formato YYYY-MM-DD a DD/MM/YYYY
 */
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

/**
 * Retorna la clase de color según el progreso del proyecto
 */
const getProgressClass = (progress) => {
  if (progress < 30) return 'bg-red-500';
  if (progress < 70) return 'bg-yellow-500';
  if (progress < 100) return 'bg-blue-500';
  return 'bg-green-500';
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