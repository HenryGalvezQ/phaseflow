<template>
  <AppLayout>
    <template #topbar>
      <TopBarHome />
    </template>

    <div class="p-4 md:p-6">
      <!-- Botón Volver -->
      <RouterLink to="/" class="mb-6 inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver a Gestión
      </RouterLink>

      <!-- Título del Dashboard -->
      <h1 class="text-3xl font-bold text-gray-800 mb-2">Dashboard Financiero</h1>
      <p class="text-gray-600 mb-8">Resumen de pagos y fases de proyectos.</p>

      <!-- Stats Grid -->
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6 mb-8">
        <!-- Total Proyectos -->
        <StatCard
          icon="FileText"
          title="Proyectos Configurados"
          :value="totalConfiguredProjects"
          subtitle="Con montos definidos"
          color="#3B82F6"
          :clickable="false"
          :loading="loading"
        />

        <!-- Fases Vencidas -->
        <StatCard
          icon="AlertTriangle"
          title="Fases Vencidas"
          :value="uniqueOverdueConfiguredProjectsCount"
          subtitle="Proyectos que requieren atención"
          color="#EF4444"
          cardType="overdue"
          :clickable="true"
          :selected="selectedCard === 'overdue'"
          @click="handleCardClick('overdue')"
          :loading="loading"
        />

        <!-- Pagos Pendientes -->
        <StatCard
          icon="Clock"
          title="Pagos Pendientes"
          :value="uniquePendingPaymentConfiguredProjectsCount"
          subtitle="Fases por cobrar"
          color="#F59E0B"
          cardType="pending"
          :clickable="true"
          :selected="selectedCard === 'pending'"
          @click="handleCardClick('pending')"
          :loading="loading"
        />
      </div>
       <!-- Summary Cards (Sensibles) -->
       <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         <div
           class="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white cursor-pointer transition-all duration-300"
           @click="toggleCollectedAmount"
           v-click-outside="handleClickOutsideAmounts"
          >
           <div class="flex items-center justify-between">
              <div>
                  <p class="text-sm opacity-90">Monto Cobrado (Configurados)</p>
                  <p
                    class="text-3xl font-bold mt-2 transition-all duration-300"
                    :class="{ 'blur-sm select-none': !showCollectedAmount }"
                  >
                    {{ showCollectedAmount ? formatCurrency(totalPaidAmountConfigured) : 'S/ ******' }}
                  </p>
                  <p v-if="totalRevenueConfigured > 0" class="text-xs opacity-75 mt-1 transition-all duration-300" :class="{ 'blur-sm select-none': !showCollectedAmount }">
                      {{ showCollectedAmount ? `${paidPercentageConfigured.toFixed(1)}% del total configurado` : '**.*% del total' }}
                  </p>
              </div>
              <!-- Icono CheckCircle -->
              <svg class="h-12 w-12 opacity-80" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
           </div>

         </div>
         <div
           class="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white cursor-pointer transition-all duration-300"
           @click="togglePendingAmount"
           v-click-outside="handleClickOutsideAmounts"
          >
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm opacity-90">Monto Pendiente (Configurados)</p>
                    <p
                      class="text-3xl font-bold mt-2 transition-all duration-300"
                       :class="{ 'blur-sm select-none': !showPendingAmount }"
                    >
                      {{ showPendingAmount ? formatCurrency(totalPendingAmountConfigured) : 'S/ ******' }}
                    </p>
                    <p v-if="totalRevenueConfigured > 0" class="text-xs opacity-75 mt-1 transition-all duration-300" :class="{ 'blur-sm select-none': !showPendingAmount }">
                        {{ showPendingAmount ? `${pendingPercentageConfigured.toFixed(1)}% del total configurado` : '**.*% del total' }}
                    </p>
                </div>
                <!-- Icono DollarSign -->
                <svg class="h-12 w-12 opacity-80" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
            </div>
         </div>
         <!-- Card Ingresos Totales Configurados (Sensible) -->
        <StatCard
          icon="TrendingUp"
          title="Ingresos Totales (Configurados)"
          :value="formatCurrency(totalRevenueConfigured)"
          :subtitle="`Cobrado: ${formatCurrency(totalPaidAmountConfigured)}`"
          color="#10B981"
          :clickable="true"
          :isSensitive="true"
          :showSensitive="showTotalIncome"
          @click="toggleTotalIncome"
          :loading="loading"
        />
       </div>

      <!-- Mensaje de Carga o Error General -->
      <div v-if="loading && !initialDataLoaded" class="text-center py-10">
        <svg class="mx-auto h-12 w-12 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="mt-2 text-gray-600">Cargando datos del dashboard...</p>
      </div>
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-8" role="alert">
        <strong class="font-bold">Error:</strong>
        <span class="block sm:inline">{{ error }}</span>
      </div>

      <!-- Tabla de Proyectos Configurados con Fases Vencidas -->
      <OverdueProjectsTable
        v-if="selectedCard === 'overdue'"
        :projects="overdueConfiguredProjectsData"
        :loading="loadingTable"
      />

      <!-- Tabla de Proyectos Configurados con Pagos Pendientes -->
      <PendingPaymentsTable
        v-if="selectedCard === 'pending'"
        :projects="pendingPaymentConfiguredProjectsData"
        :loading="loadingTable"
      />

    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted, computed, createApp } from 'vue'; // Importar createApp
import { RouterLink } from 'vue-router';
import AppLayout from '@/components/layout/AppLayout.vue';
import TopBarHome from '@/components/layout/TopBarHome.vue';
import OverdueProjectsTable from '@/components/accountant/OverdueProjectsTable.vue';
import PendingPaymentsTable from '@/components/accountant/PendingPaymentsTable.vue';
import StatCard from '@/components/ui/StatCard.vue';
import { getAllPhases, getExpiredPhases } from '@/services/phaseService';
import { getAccountantDashboard } from '@/services/dashboardService';
import { useAuthStore } from '@/store/auth';
import { useNotificationStore } from '@/store/notifications';
import { getProjectById } from '@/services/projectService';
import { getClientById } from '@/services/clientService';

// --- Directiva v-click-outside ---
// Definir la directiva localmente o importarla si la creas en un archivo separado
const vClickOutside = {
  mounted(el, binding) {
    el.__ClickOutsideHandler__ = event => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event);
      }
    };
    document.body.addEventListener('click', el.__ClickOutsideHandler__);
  },
  unmounted(el) {
    document.body.removeEventListener('click', el.__ClickOutsideHandler__);
  },
};
// Registrar la directiva globalmente si prefieres (en main.js)
// const app = createApp(App); app.directive('click-outside', vClickOutside); app.mount('#app');

// --- State Refs ---
const loading = ref(true);
const loadingTable = ref(false);
const initialDataLoaded = ref(false);
const error = ref(null);
const configuredProjectIds = ref(new Set());
const allPhases = ref([]);
const allOverduePhases = ref([]);
const projectNameMap = ref(new Map());
const projectsMap = ref(new Map());
const clientsMap = ref(new Map());
const authStore = useAuthStore();
const notify = useNotificationStore();
const selectedCard = ref(null);
const showAmounts = ref(false); // NUEVO: Estado para controlar visibilidad de montos

const showCollectedAmount = ref(false)
const showPendingAmount = ref(false)
const showTotalIncome = ref(false)

function toggleCollectedAmount() {
  showCollectedAmount.value = !showCollectedAmount.value
}

function togglePendingAmount() {
  showPendingAmount.value = !showPendingAmount.value
}

function toggleTotalIncome() {
  showTotalIncome.value = !showTotalIncome.value
}
// --- Computed Properties ---

// Total de proyectos configurados (sin cambios)
const totalConfiguredProjects = computed(() => configuredProjectIds.value.size);

// Datos para la TABLA de fases VENCIDAS de proyectos CONFIGURADOS (sin cambios)
const overdueConfiguredProjectsData = computed(() => {
  if (loading.value || !initialDataLoaded.value) return [];
  const relevantOverduePhases = allOverduePhases.value.filter(phase =>
    configuredProjectIds.value.has(phase.projectId)
  );
  console.log('TESTING!!!!',relevantOverduePhases);
  return relevantOverduePhases.map(phase => ({
    projectId: phase.projectId,
    projectName: projectNameMap.value.get(phase.projectId) || `Proyecto ID: ${phase.projectId}`,
    clientName: 'N/A',
    project: projectsMap.value.get(phase.projectId) || null,
    overduePhase: {
      id: phase.id,
      name: phase.name,
      startDate: phase.startDate,
      endDate: phase.endDate,
      amount: phase.amount
    }
  })).sort((a, b) => new Date(a.overduePhase.endDate) - new Date(b.overduePhase.endDate));


});

// Cuenta de proyectos ÚNICOS CONFIGURADOS con fases VENCIDAS (para la tarjeta) (sin cambios)
const uniqueOverdueConfiguredProjectsCount = computed(() => {
  const projectIds = new Set(overdueConfiguredProjectsData.value.map(item => item.projectId));
  return projectIds.size;
});

// Datos para la TABLA de fases PENDIENTES de proyectos CONFIGURADOS (sin cambios)
const pendingPaymentConfiguredProjectsData = computed(() => {
    if (loading.value || !initialDataLoaded.value) return [];
    const relevantPendingPhases = allPhases.value.filter(phase =>
        !phase.paid && configuredProjectIds.value.has(phase.projectId)
    );
    const groupedByProject = relevantPendingPhases.reduce((acc, phase) => {
        if (!acc[phase.projectId]) {
            acc[phase.projectId] = {
                projectId: phase.projectId,
                projectName: projectNameMap.value.get(phase.projectId) || `Proyecto ID: ${phase.projectId}`,
                project: projectsMap.value.get(phase.projectId) || null,
                clientName: 'N/A',
                pendingFases: [],
                totalPending: 0
            };
        }
        acc[phase.projectId].pendingFases.push({
            id: phase.id, name: phase.name, endDate: phase.endDate, amount: phase.amount
        });
        acc[phase.projectId].totalPending += phase.amount;
        return acc;
    }, {});
    return Object.values(groupedByProject).map(projectData => {
        projectData.pendingFases.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
        return projectData;
    }).sort((a,b) => a.projectId - b.projectId);
});

// Cuenta de proyectos ÚNICOS CONFIGURADOS con fases PENDIENTES (para la tarjeta) (sin cambios)
const uniquePendingPaymentConfiguredProjectsCount = computed(() => {
  return pendingPaymentConfiguredProjectsData.value.length;
});

// --- Computeds para Montos (sin cambios) ---
const totalPaidAmountConfigured = computed(() => {
    if (loading.value || !initialDataLoaded.value) return 0;
    return allPhases.value.reduce((sum, phase) => {
        if (configuredProjectIds.value.has(phase.projectId) && phase.paid) {
            return sum + phase.amount;
        }
        return sum;
    }, 0);
});
const totalPendingAmountConfigured = computed(() => {
    if (loading.value || !initialDataLoaded.value) return 0;
    return allPhases.value.reduce((sum, phase) => {
        if (configuredProjectIds.value.has(phase.projectId) && !phase.paid) {
            return sum + phase.amount;
        }
        return sum;
    }, 0);
});
const totalRevenueConfigured = computed(() => {
    return totalPaidAmountConfigured.value + totalPendingAmountConfigured.value;
});
const paidPercentageConfigured = computed(() => {
    const total = totalRevenueConfigured.value;
    if (total === 0) return 0;
    return (totalPaidAmountConfigured.value / total) * 100;
});
const pendingPercentageConfigured = computed(() => {
    const total = totalRevenueConfigured.value;
    if (total === 0) return 0;
    return (totalPendingAmountConfigured.value / total) * 100;
});

// --- Métodos ---

// Helper para formatear moneda (sin cambios)
const formatCurrency = (value) => {
  if (typeof value !== 'number') return 'S/ 0.00';
  return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
};

// Manejador para click en las StatCards (sin cambios)
const handleCardClick = (cardType) => {
  if (loading.value) return;
  selectedCard.value = selectedCard.value === cardType ? null : cardType;
};

// NUEVO: Método para alternar la visibilidad de los montos
const toggleAmountVisibility = () => {
    showAmounts.value = !showAmounts.value;
};

// NUEVO: Método para ocultar montos si se hace clic fuera de las tarjetas sensibles
const handleClickOutsideAmounts = (event) => {
    // // El selector ahora busca 'md:grid-cols-3' para coincidir con tu template
    const summaryCards = document.querySelectorAll('.grid.md\\:grid-cols-3.gap-6.mb-8 > div');

    let clickedOutside = true;
    summaryCards.forEach(card => {
        // Si el clic fue en la tarjeta o en un hijo de la tarjeta
        if (card === event.target || card.contains(event.target)) {
            clickedOutside = false;
        }
    });

    // La búsqueda de 'statCardTotal' ya no es necesaria, porque el
    // querySelectorAll de arriba ya captura las 3 tarjetas, incluyendo el StatCard.

    if (clickedOutside && showAmounts.value) {
        showAmounts.value = false;
    }
};


// Función principal para cargar todos los datos necesarios (sin cambios en llamadas API)
const fetchDashboardData = async () => {
  loading.value = true;
  loadingTable.value = true;
  error.value = null;
  initialDataLoaded.value = false;
  try {
    const [allPhasesData, expiredPhasesData, dashboardData] = await Promise.all([
      getAllPhases(),
      getExpiredPhases(),
      getAccountantDashboard()
    ]);

    allPhases.value = allPhasesData || [];

    const tempProjectNameMap = new Map();
    (dashboardData?.upcomingPhases || []).forEach(phaseInfo => {
      if (!tempProjectNameMap.has(phaseInfo.projectId)) {
         tempProjectNameMap.set(phaseInfo.projectId, phaseInfo.projectName);
      }
    });
     (expiredPhasesData || []).forEach(phaseInfo => {
        // Asumiendo que expiredPhasesData puede tener projectName
        if (phaseInfo.projectName && !tempProjectNameMap.has(phaseInfo.projectId)) {
            tempProjectNameMap.set(phaseInfo.projectId, phaseInfo.projectName);
        }
     });
    projectNameMap.value = tempProjectNameMap;

    const phasesByProjectId = (allPhases.value || []).reduce((acc, phase) => {
      if (!acc[phase.projectId]) acc[phase.projectId] = [];
      acc[phase.projectId].push(phase);
      return acc;
    }, {});
    const tempConfiguredIds = new Set();
    Object.keys(phasesByProjectId).forEach(projectIdStr => {
      const projectId = parseInt(projectIdStr, 10);
      const projectPhases = phasesByProjectId[projectId] || [];
      if (projectPhases.length > 0 && projectPhases.every(phase => phase.amount > 0)) {
        tempConfiguredIds.add(projectId);
      }
    });
    configuredProjectIds.value = tempConfiguredIds;

    allOverduePhases.value = expiredPhasesData || [];

    //Cargamos info de proyectos configurados
     const allProjectIds = [
      ...new Set([
        ...Array.from(configuredProjectIds.value),
        ...(allOverduePhases.value || []).map(phase => phase.projectId)
      ])
    ];

    if (allProjectIds.length > 0) {
      await fetchProjectsInfo(allProjectIds);
    }


    initialDataLoaded.value = true;

  } catch (err) {
    console.error("Error loading dashboard data:", err);
    const errorMessage = err.response?.data?.message || err.message || "No se pudieron cargar los datos del dashboard.";
    error.value = errorMessage;
    notify.show(error.value, "error");
    configuredProjectIds.value = new Set();
    allPhases.value = [];
    allOverduePhases.value = [];
    projectNameMap.value = new Map();
    clientsMap.value = new Map();
  } finally {
    loading.value = false;
    loadingTable.value = false;
  }
};

// NUEVO: Función para cargar información completa de proyectos
const fetchProjectsInfo = async (projectIds) => {
  const uniqueProjectIds = [...new Set(projectIds)];
  const projectPromises = uniqueProjectIds.map(async (projectId) => {
    try {
      const projectData = await getProjectById(projectId);
      return { projectId, projectData };
    } catch (err) {
      console.error(`Error loading project ${projectId}:`, err);
      return { projectId, projectData: null };
    }
  });

  const projectResults = await Promise.all(projectPromises);
  const tempProjectsMap = new Map();
  const clientIdsToFetch = new Set(); // ← LÍNEA NUEVA

  projectResults.forEach(({ projectId, projectData }) => {
    if (projectData) {
      tempProjectsMap.set(projectId, projectData);
      // ← LÍNEAS NUEVAS: Recopilar clientIds para cargar después
      if (projectData.clientId) {
        clientIdsToFetch.add(projectData.clientId);
      }
    }
  });

  projectsMap.value = tempProjectsMap;

  // ← LÍNEAS NUEVAS: Cargar información de clientes
  if (clientIdsToFetch.size > 0) {
    await fetchClientsInfo([...clientIdsToFetch]);
  }

  // ← LÍNEAS NUEVAS: Agregar información del cliente a cada proyecto
  tempProjectsMap.forEach((project, projectId) => {
    if (project.clientId && clientsMap.value.has(project.clientId)) {
      project.client = clientsMap.value.get(project.clientId);
    }
  });
};

const fetchClientsInfo = async (clientIds) => {
  const clientPromises = clientIds.map(async (clientId) => {
    try {
      const clientData = await getClientById(clientId);
      return { clientId, clientData };
    } catch (err) {
      console.error(`Error loading client ${clientId}:`, err);
      return { clientId, clientData: null };
    }
  });

  const clientResults = await Promise.all(clientPromises);
  const tempClientsMap = new Map();

  clientResults.forEach(({ clientId, clientData }) => {
    if (clientData) {
      tempClientsMap.set(clientId, clientData);
    }
  });

  clientsMap.value = tempClientsMap;
};


// Hook onMounted para cargar datos al inicio (sin cambios)
onMounted(() => {
  authStore.initializeAuth();
  fetchDashboardData();
});
</script>

<style scoped>
/* ... (estilos sin cambios) ... */
.loading-spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-left-color: #3b82f6; /* Azul de Tailwind */
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 20px auto;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  text-align: center;
  color: #4b5563; /* Gris de Tailwind */
}

.error-text {
  color: #ef4444; /* Rojo de Tailwind */
  text-align: center;
  padding: 20px;
  background-color: #fee2e2; /* Rojo claro */
  border: 1px solid #fca5a5; /* Rojo medio */
  border-radius: 8px;
}
</style>

