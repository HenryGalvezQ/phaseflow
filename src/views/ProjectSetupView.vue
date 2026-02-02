<!-- // src/views/ProjectSetupView.vue -->

<template>
  <AppLayout>
    <div class="relative">

      <div
        v-if="proyectoCreado && !proyectoAprobado"
        class="hidden lg:grid lg:place-content-center"
      >
        <div class="w-64 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
          <h4 class="mb-2 border-b pb-2 font-bold text-gray-800">Resumen del Proyecto</h4>
          <div class="space-y-2 text-sm">

             <p><strong class="font-semibold text-gray-600">Proyecto:</strong> {{ project.name }}</p>
            <p><strong class="font-semibold text-gray-600">Cliente:</strong> {{ clientName }}</p>
            <p><strong class="font-semibold text-gray-600">Inicio:</strong> {{ formatDate(project.startDate) }}</p>
            <p><strong class="font-semibold text-gray-600">Fin Estimado:</strong> {{ formatDate(project.estimatedEndDate) }}</p>
          </div>
        </div>
      </div>

      <div class="container mx-auto max-w-4xl py-8">

         <h2 class="mb-6 border-b px-4 pb-4 text-center text-3xl font-bold text-gray-800">
          Asistente de Configuración del Proyecto
        </h2>

        <div v-if="isLoading" class="flex min-h-[300px] items-center justify-center">
          <div class="text-center">
            <svg class="mx-auto h-12 w-12 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="mt-4 text-lg font-semibold text-gray-700">Cargando configuración...</p>
          </div>
        </div>

        <div v-else class="px-4">

          <CreateProjectSetupForm
            v-if="!proyectoCreado"
            :client-id="Number(clientId)"
            :solicitud-id="Number(solicitudId)"
            @project-created="handleProjectCreated"
            @cancel="cancelar"
          />

          <div v-else-if="proyectoCreado && !tasksCreated">

            <TaskStepper
              :current-step="tareaActual"
              :total-steps="totalTareas"
              :steps="stepperSteps"
            />

            <UpdateTaskSetupForm
              v-if="tareaActual < projectTasks.length"
              :key="projectTasks[tareaActual].id"
              :task="projectTasks[tareaActual]"
              :project-id="createdProjectId"
              :estimated-end-date="estimatedEndDate"
              :task-index="tareaActual"
              :total-tasks="totalTareas"
              :project-start-date="project.startDate"
              :previous-task-end-date="tareaActual > 0 ? projectTasks[tareaActual - 1]?.endDate : null"
              :can-remove-task="totalTareas > projectTasks.length"
              @go-back="retrocederPaso"
              @go-next="avanzarPaso"
              @task-updated="handleTaskUpdated"
              @task-added="handleTaskAdded"
              @remove-last-task="handleRemoveLastTask"
            />

            <CreateTaskSetupForm
              v-else
              :key="tareaActual"
              :project-id="createdProjectId"
              :estimated-end-date="estimatedEndDate"
              :task-index="tareaActual"
              :total-tasks="totalTareas"
              :project-start-date="project.startDate"
              :previous-task-end-date="tareaActual > 0 ? projectTasks[tareaActual - 1]?.endDate : null"
              :can-remove-task="totalTareas > projectTasks.length"
              @task-created="handleTaskCreated"
              @task-added="handleTaskAdded"
              @go-back="retrocederPaso"
              @remove-last-task="handleRemoveLastTask"
            />

          </div>

          <PaymentScheduleForm
            v-else-if="proyectoCreado && tasksCreated && !paymentScheduleConfigured"
            :project-tasks="projectTasks"
            :project-id="createdProjectId"
            @schedule-configured="handleScheduleConfigured"
            @cancel="cancelar"
            @go-back="retrocederPaso"
          />

          <div v-else-if="proyectoAprobado" class="mt-6 text-center">
            <div class="rounded-lg border border-green-200 bg-green-50 p-6">
              <div class="mb-4 flex items-center justify-center">
                <div class="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">

                   <span class="text-4xl">✅</span>
                </div>
              </div>
              <h3 class="mb-2 text-2xl font-semibold text-green-800">¡Proyecto Aprobado!</h3>
              <p class="mb-6 text-green-700">
                Todas las tareas y fases de pago han sido configuradas exitosamente.
              </p>
              <div class="flex flex-wrap justify-center gap-4">
                <button @click="contactarWhatsApp" class="btn btn-primary">
                  Notificar al Cliente por WhatsApp
                </button>

                 <button @click="verProyecto" class="btn btn-secondary">
                  Ir a Detalles del Proyecto
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Componentes
import AppLayout from '@/components/layout/AppLayout.vue';
import CreateProjectSetupForm from '@/components/project/CreateProjectSetupForm.vue';
import CreateTaskSetupForm from '@/components/task/CreateTaskSetupForm.vue';
import UpdateTaskSetupForm from '@/components/task/UpdateTaskSetupForm.vue';
import TaskStepper from '@/components/task/TaskStepper.vue';
import PaymentScheduleForm from '@/components/project/PaymentScheduleForm.vue';

// Servicios
import { updateProjectRequestWithProjectId, getProjectRequestById, changeRequestStatus } from '@/services/projectRequestService';
import { updateProjectTaskCount } from '@/services/projectService';
import { useNotificationStore } from '@/store/notifications';
import { getProjectById } from '@/services/projectService';
import { getTasksByProjectId } from '@/services/taskService';
import { getClientById } from '@/services/clientService';
import { useAuthStore } from '@/store/auth';
import { formatDate } from '@/utils/format';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const notify = useNotificationStore();

// Estado
const isLoading = ref(true);
const solicitudId = ref(Number(route.params.solicitudId) || null);
const clientId = ref(Number(route.params.clientId) || null);
const proyectoCreado = ref(false);
const tasksCreated = ref(false);
const paymentScheduleConfigured = ref(false);
const proyectoAprobado = ref(false);
const createdProjectId = ref(null);
const totalTareas = ref(0);
const tareaActual = ref(0);
const estimatedEndDate = ref('');
const project = ref({});
const clientName = ref('');
const projectTasks = ref([]);

const stepperSteps = computed(() => {
  return Array.from({ length: totalTareas.value }, (_, i) => ({
    title: `Tarea ${i + 1}`,
    subtitle: i < projectTasks.value.length ? 'Configurada' : i === tareaActual.value ? 'En curso' : 'Pendiente',
  }));
});


onMounted(async () => {
  authStore.initializeAuth();

  // Validación básica
  if (!solicitudId.value) {
    isLoading.value = false;
    return;
  }

  try {
    // **PASO 1: SIEMPRE verificar el estado de la solicitud**
    const solicitud = await getProjectRequestById(solicitudId.value);
    
    // **PASO 2: Si la solicitud ya tiene un proyecto asociado, reanudar desde ahí**
    if (solicitud.createdProjectId) {
      console.log('🔄 Reanudando configuración existente...');
      
      createdProjectId.value = solicitud.createdProjectId;
      
      // Cargar datos del proyecto, cliente y tareas en paralelo
      const [fetchedProject, cliente, tareasExistentes] = await Promise.all([
        getProjectById(createdProjectId.value),
        getClientById(clientId.value),
        getTasksByProjectId(createdProjectId.value),
      ]);

      if (!fetchedProject) {
        throw new Error('El proyecto asociado no fue encontrado');
      }

      // Actualizar el estado con los datos recuperados
      project.value = fetchedProject;
      clientName.value = `${cliente.user.firstName} ${cliente.user.lastName}`;
      projectTasks.value = (tareasExistentes || []).sort((a, b) => a.id - b.id);
      tareaActual.value = tareasExistentes?.length || 0;

      proyectoCreado.value = true;
      estimatedEndDate.value = fetchedProject.estimatedEndDate;
      totalTareas.value = fetchedProject.numTasks || 1;

      // **PASO 3: Determinar en qué fase está según el estado de la solicitud**
      if (solicitud.status === 'APROBADO') {
        // Si está aprobado, todo está completo
        tasksCreated.value = true;
        paymentScheduleConfigured.value = true;
        proyectoAprobado.value = true;
        console.log('✅ Proyecto completamente configurado');
      } else if (tareaActual.value >= totalTareas.value) {
        // Si ya se crearon todas las tareas, pasar a configuración de fases
        tasksCreated.value = true;
        console.log('📋 Todas las tareas creadas, pendiente configurar fases de pago');
      } else {
        // Aún faltan tareas por configurar
        console.log(`⚙️ Configuración en progreso: ${tareaActual.value}/${totalTareas.value} tareas`);
      }
    } else {
      // **PASO 4: Si NO hay proyecto asociado, es una configuración nueva**
      console.log('🆕 Iniciando nueva configuración de proyecto');
      
      // Validar que el estado sea apropiado para crear un proyecto
      if (solicitud.status === 'APROBADO' || solicitud.status === 'RECHAZADO') {
        notify.show('Esta solicitud ya fue procesada', 'warning');
        router.push('/projects-requests');
        return;
      }
    }
  } catch (err) {
    console.error('Error al cargar la configuración del proyecto:', err);
    notify.show('Error al cargar la configuración del proyecto', 'error');
    router.push('/projects-requests');
  } finally {
    isLoading.value = false;
  }
});

const handleProjectCreated = async ({ id, tasks }) => {
  createdProjectId.value = id;
  totalTareas.value = tasks || 1;
  const fetchedProject = await getProjectById(id);
  const solicitud = await getProjectRequestById(solicitudId.value);

  project.value = fetchedProject;
  estimatedEndDate.value = fetchedProject.estimatedEndDate;
  try {
    const cliente = await getClientById(clientId.value);
    clientName.value = `${cliente.user.firstName} ${cliente.user.lastName}`;
  } catch (e) {
    clientName.value = 'No disponible';
  }

  proyectoCreado.value = true;
  await updateProjectRequestWithProjectId(solicitud, id);
};

const handleTaskCreated = ({ created, newTask }) => {
  if (!created) return;
  projectTasks.value.push(newTask);
  avanzarPaso();
};

const handleTaskUpdated = (updatedTask) => {
  const index = projectTasks.value.findIndex(t => t.id === updatedTask.id);
  if (index !== -1) {
    projectTasks.value[index] = updatedTask;
  }
};

const handleRemoveLastTask = async () => {
  if (totalTareas.value <= projectTasks.value.length) {
    notify.show('No se puede quitar una tarea que ya ha sido guardada.', 'warning');
    return;
  }

  try {
    const newTaskCount = totalTareas.value - 1;
    await updateProjectTaskCount(createdProjectId.value, newTaskCount);
    totalTareas.value = newTaskCount;
    project.value.numTasks = newTaskCount;
    notify.show('Se ha quitado una ranura de tarea.', 'success');

    if (tareaActual.value >= newTaskCount) {
      tareaActual.value--;
    }
  } catch (err) {
    console.error('Error al quitar tarea:', err);
    notify.show('No se pudo quitar la tarea adicional.', 'error');
  }
};

const handleTaskAdded = ({ newTaskCount }) => {
  totalTareas.value = newTaskCount
  project.value.numTasks = newTaskCount
};

const handleScheduleConfigured = async () => {
  try {
    await changeRequestStatus(solicitudId.value, 'APROBADO');
    paymentScheduleConfigured.value = true;
    proyectoAprobado.value = true;
  } catch (err) {
    console.error('Error al aprobar la solicitud:', err);
  }
};

const retrocederPaso = () => {
  if (tasksCreated.value) {
    tasksCreated.value = false;
    paymentScheduleConfigured.value = false;
    tareaActual.value = projectTasks.value.length - 1;
  } else if (tareaActual.value > 0) {
    tareaActual.value--;
  }
};

const avanzarPaso = () => {
  if (tareaActual.value < totalTareas.value - 1) {
    tareaActual.value++;
  } else {
    tasksCreated.value = true;
  }
};

const contactarWhatsApp = async () => {
  try {
    const cliente = await getClientById(clientId.value);
    if (!cliente.phone) {
      alert('El cliente no tiene un número de teléfono registrado.');
      return;
    }
    const mensaje = encodeURIComponent(`¡Tu proyecto "${project.value.name}" ha sido aprobado y configurado! Ya puedes visualizarlo en la plataforma.`);
    const url = `https://wa.me/51${cliente.phone}?text=${mensaje}`;
    window.open(url, '_blank');
  } catch (err) {
    console.error('Error al intentar contactar por WhatsApp:', err);
  }
};

const verProyecto = () => {
  router.push({ name: 'project-detail', params: { id: createdProjectId.value } });
};

const cancelar = () => {
  router.push('/projects-requests');
};
</script>

<style scoped>
.input {
  @apply w-full border px-3 py-2 rounded;
}
.textarea {
  @apply w-full border px-3 py-2 rounded h-24;
}
.btn-primary {
  @apply bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors;
}
.btn-secondary {
  @apply bg-gray-100 text-gray-700 px-4 py-2 rounded hover:bg-gray-200 transition-colors;
}
</style>
