<!-- // src/views/HomeView.vue: -->
<template>
  <AppLayout>
    <div class="max-w-7xl mx-auto">

      <div v-if="authStore.successMessage"
        class="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center space-x-2">
        <svg class="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ authStore.successMessage }}</span>
      </div>

      <div v-if="authStore.user.role === 'ROLE_CLIENTE'" class="mb-8">
        <ProjectOverViewSection
          :projects="displayableProjects"
          :refreshSignalCounter="refreshSignalCounter"
        />
        <div v-if="projectRequests.length > 0" class="mt-12">
            <h2 class="text-2xl font-bold text-gray-800 mb-4">Mis Solicitudes de Proyecto</h2>
            <div class="space-y-4">
                <ProjectRequestCard
                    v-for="req in projectRequests"
                    :key="req.id"
                    :request="req"
                />
            </div>
        </div>
      </div>

      <div v-else-if="authStore.user.role === 'ROLE_ADMIN'" class="mb-8">
        <AdminOverviewSection/>
      </div>

      <div v-else-if="authStore.user.role === 'ROLE_COLABORADOR'" class="mb-8">
        <CollaboratorOverviewSection
          v-if="!showCollaboratorProjectList"
          @show-assigned-list="handleShowAssignedList"
        />
      </div>

      <div v-else-if="authStore.user.role === 'ROLE_CONTADOR'" class="mb-8">
        <AccountantOverviewSection
          v-if="!showAccountantProjectList"
          @show-unconfigured-list="handleShowAccountantProjectList('porConfigurar')"
          @show-configured-list="handleShowAccountantProjectList('configurados')"
          :unconfigured-count="unconfiguredProjects.length"
          :configured-count="configuredProjects.length"
        />
      </div>

      <div class="fixed bottom-6 right-6">
        <button
          v-if="authStore.user.role === 'ROLE_CLIENTE'"
          @click="onClickCreateProject"
          class="flex items-center space-x-3 px-8 py-4 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors font-medium shadow-sm"
          :class="{ 'opacity-60 cursor-not-allowed': hasActiveProjectRequest }"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span class="text-lg">Crear nueva solicitud de proyecto</span>
        </button>
      </div>
    </div>

    <ClientForm v-if="showClientForm" :visible="showClientForm" @close="onClientFormClosed" />
    <CreateRequestProjectForm v-if="showProjectForm" :visible="showProjectForm" @close="onRequestProjectClosed" @successSubmit="onProjectRequestCreated" />
    <NewProjectsNotificationModal
      v-if="showNewProjectsModal"
      :visible="showNewProjectsModal"
      :project-count="newProjectsForAccountantCount"
      @close="showNewProjectsModal = false"
    />

    <NewRequestsNotificationModal
      v-if="showNewRequestsModal"
      :visible="showNewRequestsModal"
      :request-count="newRequestsCount"
      @close="showNewRequestsModal = false"
    />

    <!-- Notification -->
   <NotificationModal
    v-model="showNotificationModal"
    title="Pagos vencidos"
    message="Tienes pagos con fases vencidas. La fecha máxima de pago ya ha pasado."
  />

  </AppLayout>
</template>

<script setup>
import NotificationModal from '@/components/ui/NotificationModal.vue';
import AccountantOverviewSection from '@/components/accountant/AccountantOverviewSection.vue';
import NewProjectsNotificationModal from '@/components/accountant/NewProjectsNotificationModal.vue';
import AdminOverviewSection from '@/components/admin/AdminOverviewSection.vue';
import NewRequestsNotificationModal from '@/components/admin/NewRequestsNotificationModal.vue';
import ClientForm from '@/components/ClientForm.vue';
import CollaboratorOverviewSection from '@/components/collaborator/CollaboratorOverviewSection.vue';
import AppLayout from '@/components/layout/AppLayout.vue';
import CreateRequestProjectForm from '@/components/project-request/CreateRequestProjectForm.vue';
import ProjectRequestCard from '@/components/project-request/ProjectRequestCard.vue';
import ProjectOverViewSection from "@/components/project/ProjectOverviewSection.vue";
import { getMyClientProfile } from '@/services/clientService';
import { getPendingAndUnseenRequestsCount } from '@/services/notificationService';
import { getAllPhases, getPhasesByProjectId } from '@/services/phaseService';
import { getProjectRequestsByClientId } from '@/services/projectRequestService';
import { getAllProjects, getProjectsByUserId } from '@/services/projectService';
import { useAuthStore } from '@/store/auth';
import { useNotificationStore } from '@/store/notifications';
import { computed, onMounted, ref, watch } from 'vue';

// --- State ---
const authStore = useAuthStore();
const notify = useNotificationStore();
const showClientForm = ref(false);
const showProjectForm = ref(false);
const refreshSignalCounter = ref(0);
const projectRequests = ref([]);
const allClientProjects = ref([]);
const showCollaboratorProjectList = ref(false);
const showAccountantProjectList = ref(false);
const showNewProjectsModal = ref(false);
const phasesByProjectId = ref({});

// State para el rol Contador
const unconfiguredProjects = ref([]);
const configuredProjects = ref([]);
const currentAccountantList = ref([]);
const accountantListTitle = ref('');
const accountantViewType = ref('');

// --- Computed Properties ---
const hasActiveProjectRequest = computed(() => {
  return projectRequests.value.some(
    request => request.status === 'PENDIENTE' || request.status === 'REVISANDO'
  );
});

const displayableProjects = computed(() => {
  if (!projectRequests.value.length || !allClientProjects.value.length) {
    return [];
  }
  const approvedProjectIds = new Set(
    projectRequests.value
      .filter(r => r.status === 'APROBADO' && r.createdProjectId)
      .map(r => r.createdProjectId)
  );
  return allClientProjects.value.filter(p => approvedProjectIds.has(p.id));
});

const newProjectsForAccountantCount = computed(() => {
  if (!unconfiguredProjects.value.length || Object.keys(phasesByProjectId.value).length === 0) {
    return 0;
  }
  const newProjects = unconfiguredProjects.value.filter(project => {
    const projectPhases = phasesByProjectId.value[project.id] || [];
    return projectPhases.length > 0 && projectPhases.every(phase => phase.amount === 0);
  });
  return newProjects.length;
});

const showNotificationModal = ref(false)

watch(displayableProjects, async () => {
  console.log('WATCH',displayableProjects.value);
  const phases = await Promise.all(displayableProjects.value.map(async (disProject) => {
    return getPhasesByProjectId(disProject.id)
  }))
  const hasOverduePhase =  phases.flat(1).some(phase => {
    return new Date() > new Date(phase.endDate)
  })
  console.log(hasOverduePhase);
  showNotificationModal.value = hasOverduePhase

})

// --- Methods ---
const handleShowAssignedList = () => {
  showCollaboratorProjectList.value = true;
};

const handleShowAccountantProjectList = (listType) => {
  accountantViewType.value = listType;
  if (listType === 'porConfigurar') {
    currentAccountantList.value = unconfiguredProjects.value;
    accountantListTitle.value = "Lista de Proyectos por Configurar";
  } else {
    currentAccountantList.value = configuredProjects.value;
    accountantListTitle.value = "Lista de Proyectos Configurados";
  }
  showAccountantProjectList.value = true;
};

// -- Modal solicitudes nuevas
const showNewRequestsModal = ref(false);
const newRequestsCount = ref(0);
const hasShownRequestsModal = ref(false);

onMounted(async () => {
  authStore.initializeAuth();
  const userRole = authStore.user.role;

  // ===== ROL ADMIN =====
  if (userRole === 'ROLE_ADMIN') {
    // Verificar si ya se mostró el modal en esta sesión
    const modalShown = sessionStorage.getItem('adminRequestsModalShown');

    try {
      const count = await getPendingAndUnseenRequestsCount();
      newRequestsCount.value = count;

      console.log('Solicitudes pendientes no vistas:', count); // DEBUG

      // Solo mostrar si hay solicitudes nuevas Y no se ha mostrado en esta sesión
      if (count > 0 && !modalShown) {
        showNewRequestsModal.value = true;
        hasShownRequestsModal.value = true;
        sessionStorage.setItem('adminRequestsModalShown', 'true');
        console.log('Modal de solicitudes mostrado'); // DEBUG
      } else {
        console.log('Modal no se muestra. Count:', count, 'ModalShown:', modalShown); // DEBUG
      }
    } catch (err) {
      console.error("Error cargando notificaciones para admin:", err);
    }
    return; // Salir aquí para admin
  }

  // ===== ROL CONTADOR =====
  if (userRole === 'ROLE_CONTADOR') {
    try {
      const [projectsData, phasesData] = await Promise.all([
        getAllProjects(),
        getAllPhases()
      ]);

      phasesByProjectId.value = phasesData.reduce((acc, phase) => {
        if (!acc[phase.projectId]) acc[phase.projectId] = [];
        acc[phase.projectId].push(phase);
        return acc;
      }, {});

      for (const project of projectsData) {
        const projectPhases = phasesByProjectId.value[project.id] || [];
        if (projectPhases.length === 0) {
          continue;
        }
        const allConfigured = projectPhases.every(phase => phase.amount > 0);
        if (allConfigured) {
          configuredProjects.value.push(project);
        } else {
          unconfiguredProjects.value.push(project);
        }
      }

      if (newProjectsForAccountantCount.value > 0) {
        showNewProjectsModal.value = true;
      }
    } catch (err) {
      console.error("Error cargando datos para el contador:", err);
      notify.show("Error al cargar los datos de proyectos.", "error");
    }
    return; // Salir aquí para contador
  }

  // ===== ROL ADMIN Y COLABORADOR (sin lógica adicional) =====
  if (userRole === 'ROLE_ADMIN' || userRole === 'ROLE_COLABORADOR') {
    return;
  }

  // ===== ROL CLIENTE =====
  if (userRole === 'ROLE_CLIENTE') {
    const userId = authStore.user?.id;
    if (!userId) return;

    if (authStore.clientId) {
      try {
        const [requestsResult, projectsResult] = await Promise.all([
          getProjectRequestsByClientId(),
          getProjectsByUserId(userId)
        ]);
        projectRequests.value = requestsResult || [];
        allClientProjects.value = projectsResult || [];
      } catch (err) {
        console.error('Error al obtener solicitudes o proyectos del cliente:', err);
      }
    } else {
      try {
        const clientDTO = await getMyClientProfile();
        authStore.clientId = clientDTO.id;
        localStorage.setItem('clientId', clientDTO.id);
        onMounted(); // Recursión para recargar con clientId
      } catch (err) {
        if (err.response?.status === 404) {
          showClientForm.value = true;
        } else {
          console.error('Error al verificar si existe cliente:', err);
        }
      }
    }
  }
});

const onClickCreateProject = () => {
  if (hasActiveProjectRequest.value) {
    notify.show('No puedes enviar otra solicitud hasta que la actual sea aprobada o rechazada.', 'warning');
    return;
  }
  if (!authStore.clientId) {
    showClientForm.value = true;
    return;
  }
  showProjectForm.value = true;
};

const onProjectRequestCreated = async (newRequest) => {
  projectRequests.value.unshift(newRequest);
  showProjectForm.value = false;
  try {
    const freshRequests = await getProjectRequestsByClientId();
    projectRequests.value = freshRequests || [];
  } catch (err) {
    console.error('Error al recargar solicitudes:', err);
  }
};

const onRequestProjectClosed = () => {
  showProjectForm.value = false;
};

const onClientFormClosed = ({ created, newClient }) => {
  showClientForm.value = false;
  if (created && newClient) {
    authStore.clientId = newClient.id;
    localStorage.setItem('clientId', newClient.id);
    onMounted();
  }
};

const onProjectFormClosed = ({ created, newProject }) => {
  showProjectForm.value = false;
  if (created && newProject) {
    refreshSignalCounter.value += 1;
  }
};
</script>

<style scoped>
/* Boton */
.create-button-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
}

.create-button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 32px;
  background-color: #1f2937; /* gris oscuro */
  color: white;
  border-radius: 8px;
  font-weight: 500;
  font-size: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.create-button:hover {
  background-color: #111827;
}

.create-button:disabled {
  background-color: #6b7280;
  cursor: not-allowed;
}

.icon {
  width: 24px;
  height: 24px;
}

.label {
  font-size: 18px;
}

</style>
