<template>
  <AppLayout>
    <div class="p-4 md:p-6">
      <RouterLink to="/" class="mb-6 inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver a Gestión
      </RouterLink>

      <h1 class="text-3xl font-bold text-gray-800 mb-2">Dashboard Administrativo</h1>
      <p class="text-gray-600 mb-8">Indicadores clave de rendimiento y gestión de proyectos.</p>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        <StatCard
          icon="FileText"
          title="Total Proyectos"
          :value="summaryStats.totalProjects"
          :loading="loadingSummary"
          subtitle="Todos los proyectos"
          color="#3B82F6"
          :clickable="false"
        />
        <StatCard
          icon="TrendingUp"
          title="Proyectos en Tiempo"
          :value="summaryStats.onTimeProjects"
          :loading="loadingSummary"
          subtitle="Sin retrasos"
          color="#10B981"
          :clickable="true"
          cardType="ON_TIME"
          :selected="selectedProjectStatus === 'ON_TIME'"
          @click="handleProjectCardClick('ON_TIME')"
        />
        <StatCard
          icon="AlertTriangle"
          title="Proyectos en Riesgo"
          :value="summaryStats.atRiskProjects"
          :loading="loadingSummary"
          subtitle="Con tareas vencidas"
          color="#F59E0B"
          :clickable="true"
          cardType="AT_RISK"
          :selected="selectedProjectStatus === 'AT_RISK'"
          @click="handleProjectCardClick('AT_RISK')"
        />
        <StatCard
          icon="Clock"
          title="Proyectos Retrasados"
          :value="summaryStats.delayedProjects"
          :loading="loadingSummary"
          subtitle="Fecha límite superada"
          color="#EF4444"
          :clickable="true"
          cardType="DELAYED"
          :selected="selectedProjectStatus === 'DELAYED'"
          @click="handleProjectCardClick('DELAYED')"
        />
        <StatCard
          icon="FileText" 
          title="Proyectos Completados"
          :value="summaryStats.completedProjects"
          :loading="loadingSummary"
          subtitle="Finalizados"
          color="#6B7280"
          :clickable="true"
          cardType="COMPLETED"
          :selected="selectedProjectStatus === 'COMPLETED'"
          @click="handleProjectCardClick('COMPLETED')"
        />
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon="FileText"
          title="Total Tareas"
          :value="taskStats.total"
          :loading="loadingTasks"
          subtitle="Tareas en proyectos activos"
          color="#6366F1"
          :clickable="false"
        />
        <StatCard
          icon="Clock"
          title="Tareas en Revisión"
          :value="taskStats.inReview"
          :loading="loadingTasks"
          subtitle="Pendientes de aprobación"
          color="#8B5CF6"
          :clickable="false" 
        />
        <StatCard
          icon="AlertTriangle"
          title="Tareas Vencidas"
          :value="taskStats.overdue"
          :loading="loadingTasks"
          subtitle="Requieren atención"
          color="#EF4444"
          :clickable="true" 
          cardType="OVERDUE_TASKS"
          :selected="selectedTaskTable === 'OVERDUE_TASKS'"
          @click="handleTaskCardClick('OVERDUE_TASKS')"
        />
        <StatCard
          icon="FileText"
          title="Colaboradores"
          :value="teamStats.collaborators"
          :loading="loadingTasks"
          :subtitle="`Eficiencia: ${teamStats.efficiency.toFixed(1)}%`"
          color="#10B981"
          :clickable="true" 
          cardType="TEAM_WORKLOAD"
          :selected="selectedTaskTable === 'TEAM_WORKLOAD'"
          @click="handleTaskCardClick('TEAM_WORKLOAD')"
        />
      </div>

      <!-- Tabla de Proyectos Filtrada por Estado -->
      <div v-if="selectedProjectStatus">
        <ProjectDetailedStatusTable
          :filterStatus="selectedProjectStatus"
          :key="selectedProjectStatus" />
      </div>

      <!-- Tabla de Tareas Vencidas -->
      <div v-if="selectedTaskTable === 'OVERDUE_TASKS'">
        <OverdueTasksTable :key="selectedTaskTable" />
      </div>
      
      <div v-if="selectedTaskTable === 'TEAM_WORKLOAD'">
        <TeamWorkloadTable :key="selectedTaskTable" />
      </div>

      <!-- Aquí irán otras tablas de tareas en el futuro (ej. Team Workload) -->

    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import AppLayout from '@/components/layout/AppLayout.vue';
import StatCard from '@/components/ui/StatCard.vue'; 
import ProjectDetailedStatusTable from '@/components/admin/ProjectDetailedStatusTable.vue';
import OverdueTasksTable from '@/components/admin/OverdueTasksTable.vue';
import { getAdminProjectSummary, getAdminTaskSummary } from '@/services/dashboardService';
import { useNotificationStore } from '@/store/notifications';
import TeamWorkloadTable from '@/components/admin/TeamWorkloadTable.vue';

const notify = useNotificationStore();

// Estados para el Resumen de Proyectos (Tarea 2)
const loadingSummary = ref(true);
const summaryStats = ref({
  totalProjects: 0,
  onTimeProjects: 0,
  atRiskProjects: 0,
  delayedProjects: 0,
  completedProjects: 0
});

// Estados para el Resumen de Tareas y Equipo (Tarea 3)
const loadingTasks = ref(true);
const taskStats = ref({
  total: 0,
  assigned: 0,
  inProgress: 0,
  inReview: 0,
  done: 0,
  rejected: 0,
  overdue: 0
});
const teamStats = ref({
  collaborators: 0,
  efficiency: 0
});

// Estado para controlar qué tabla se muestra
const selectedProjectStatus = ref(null); // Para la tabla de proyectos
const selectedTaskTable = ref(null);     // Para las tablas de tareas (Vencidas, Equipo)

onMounted(async () => {
  loadingSummary.value = true;
  loadingTasks.value = true;

  const [summaryResult, tasksResult] = await Promise.allSettled([
    getAdminProjectSummary(),
    getAdminTaskSummary()
  ]);

  if (summaryResult.status === 'fulfilled') {
    summaryStats.value = summaryResult.value;
  } else {
    console.error(summaryResult.reason);
    notify.show(summaryResult.reason.message || 'Error al cargar resumen de proyectos.', 'error');
  }
  loadingSummary.value = false;

  if (tasksResult.status === 'fulfilled') {
    taskStats.value = tasksResult.value.tasks;
    teamStats.value = tasksResult.value.team;
  } else {
    console.error(tasksResult.reason);
    notify.show(tasksResult.reason.message || 'Error al cargar resumen de tareas.', 'error');
  }
  loadingTasks.value = false;
});

/**
 * Maneja el clic en las tarjetas de KPIs de Proyectos.
 */
const handleProjectCardClick = (statusLabel) => {
  // Ocultar las otras tablas (de tareas)
  selectedTaskTable.value = null; 
  
  // Alternar la visibilidad de la tabla de proyectos
  if (selectedProjectStatus.value === statusLabel) {
    selectedProjectStatus.value = null; // Ocultar si se hace clic de nuevo
  } else {
    selectedProjectStatus.value = statusLabel; // Mostrar/filtrar
  }
};

/**
 * Maneja el clic en las tarjetas de KPIs de Tareas/Equipo.
 */
const handleTaskCardClick = (tableType) => {
  // Ocultar la tabla de proyectos
  selectedProjectStatus.value = null;

  // Alternar la visibilidad de las tablas de tareas
  if (selectedTaskTable.value === tableType) {
    selectedTaskTable.value = null;
  } else {
    selectedTaskTable.value = tableType;
  }
};
</script>