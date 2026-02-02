<template>
  <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-8 animate-fadeIn border border-gray-200">
    <div class="flex items-center gap-2 mb-4">
      <svg class="h-6 w-6 text-purple-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
      </svg>
      <h2 class="text-xl font-bold text-gray-800">Carga de Trabajo del Equipo</h2>
    </div>

    <div v-if="loading" class="text-center py-10">
      <svg class="mx-auto h-8 w-8 animate-spin text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p class="mt-2 text-sm text-gray-500">Cargando carga de trabajo...</p>
    </div>

    <div v-else-if="error" class="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-center">
      <p><strong>Error:</strong> {{ error }}</p>
    </div>

    <div v-else-if="collaborators.length === 0" class="text-center py-10 text-gray-500">
      <svg class="mx-auto h-10 w-10 text-gray-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
      </svg>
      <p class="font-semibold">No hay colaboradores</p>
      <p class="text-sm">No se encontraron colaboradores activos en el sistema.</p>
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[900px]">
        <thead>
          <tr class="border-b-2 border-gray-200 bg-gray-50">
            <th class="th text-left">Colaborador</th>
            <th class="th text-center">Tareas Asignadas</th>
            <th class="th text-center">En Progreso</th>
            <th class="th text-center">Completadas</th>
            <th class="th text-center">Vencidas</th>
            <th class="th text-center">Eficiencia</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="collab in collaborators" :key="collab.userId" class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            
            <td class="td">
              <div class="font-semibold text-gray-900">{{ collab.fullName }}</div>
            </td>
            
            <td class="td text-center">
              <span class="metric-badge bg-blue-100 text-blue-700">
                {{ collab.assigned }}
              </span>
            </td>
            
            <td class="td text-center">
              <span class="metric-badge bg-orange-100 text-orange-700">
                {{ collab.inProgress }}
              </span>
            </td>
            
            <td class="td text-center">
              <span class="metric-badge bg-green-100 text-green-700">
                {{ collab.done }}
              </span>
            </td>
            
            <td class="td text-center">
              <span class="metric-badge" :class="collab.overdue > 0 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'">
                {{ collab.overdue }}
              </span>
            </td>
            
            <td class="td">
              <div class="flex items-center gap-2 justify-center">
                <div class="w-24 bg-gray-200 rounded-full h-2.5">
                  <div 
                    class="h-2.5 rounded-full transition-all duration-300" 
                    :class="getEfficiencyColor(collab.efficiency)" 
                    :style="{ width: `${collab.efficiency}%` }"
                  ></div>
                </div>
                <span class="text-sm font-semibold text-gray-700 min-w-[45px] text-right">{{ collab.efficiency }}%</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getTeamWorkload } from '@/services/dashboardService';
import { useNotificationStore } from '@/store/notifications';

const notify = useNotificationStore();

const loading = ref(true);
const error = ref(null);
const collaborators = ref([]);

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await getTeamWorkload();
    collaborators.value = data || [];
  } catch (err) {
    console.error(err);
    error.value = err.message || 'No se pudo cargar la carga de trabajo del equipo.';
    notify.show(error.value, 'error');
  } finally {
    loading.value = false;
  }
});

/**
 * Retorna la clase de color según la eficiencia del colaborador
 */
const getEfficiencyColor = (efficiency) => {
  if (efficiency >= 90) return 'bg-green-500';
  if (efficiency >= 75) return 'bg-blue-500';
  if (efficiency >= 60) return 'bg-orange-500';
  return 'bg-red-500';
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
.metric-badge {
  @apply inline-flex items-center justify-center px-3 py-1.5 rounded-full text-sm font-semibold min-w-[40px];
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