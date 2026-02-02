<template>
  <AppLayout>
    <template #topbar>
      <TopBarProject @go-back="goBack" @update="onClickUpdate" @delete="onClickDelete" />
    </template>

    <div class="container">
      <div v-if="loading" class="loading-text">Cargando detalle del proyecto...</div>
      <div v-else-if="!project" class="error-text">
        Proyecto no encontrado o no tienes permisos para verlo.
      </div>
      <div v-else class="project-container">
        <div class="project-header">
          <div class="header-content">
            <h1 class="project-title">{{ project.name }}</h1>
            <p class="project-description">{{ project.description }}</p>
          </div>
        </div>

        <div class="project-details-card">
          <h3 class="details-title">Información del Proyecto</h3>
          <div class="details-grid">
            <div>
              <span class="label">Estado: </span>
              <span>{{ project.status }}</span>
            </div>
            <div>
              <span class="label">Fecha de inicio: </span>
              <span>{{ project.startDate }}</span>
            </div>
            <div>
              <span class="label">Fecha estimada de fin: </span>
              <span>{{ project.estimatedEndDate }}</span>
            </div>
            <div>
              <span class="label">Tipo: </span>
              <span>{{ projectTypeName }}</span>
            </div>
            <div>
              <span class="label">Instituciones: </span>
              <span>{{ institutionNames }}</span>
            </div>
            <div>
              <span class="label">Especialidades: </span>
              <span>{{ specialtyNames }}</span>
            </div>
          </div>
        </div>

        <div class="phases-section mt-8">
          <h2 class="section-title">Fases del Proyecto</h2>
          <div v-if="!phasesWithTasks  || phasesWithTasks.length === 0" class="empty-state">
            <p>No hay fases definidas para este proyecto.</p>
          </div>
          <div v-else class="phases-list space-y-6">
            <div v-for="(phase) in phasesWithTasks" :key="phase.id" class="phase-card">
              <div :class="['phase-header', { expired: canViewPaymentInfo && phase.status === 'Vencido' }]" >
                <div>
                  <h3 class="phase-title">{{ phase.name }}</h3>
                  <div class="phase-meta">
                    <span class="meta-item"><strong>Inicio:</strong> {{ formatDate(phase.startDate) }}</span>
                    <span class="meta-item"><strong>Fin:</strong> {{ formatDate(phase.endDate) }}</span>
                    <span v-if="canViewPaymentInfo" class="meta-item"><strong>Monto:</strong> {{ formatCurrency(phase.amount) }}</span>
                  </div>
                </div>
                <div class="flex flex-col items-end gap-2">
                  <span
                    v-if="canViewPaymentInfo && !authStore.isCollaborator"
                    class="payment-status-badge"
                    :class="phase.paid ? 'bg-green-200 text-green-900' : 'bg-yellow-200 text-yellow-900'"
                  >
                    {{ phase.status }}
                  </span>
                  <div v-if="authStore.user.role === 'ROLE_CONTADOR'" class="payment-actions">
                    <button
                      v-if="viewContext !== 'configurados'"
                      @click="openAmountModal(phase)"
                      class="btn-edit-phase"
                    >
                      Editar Monto
                    </button>
                    <button
                      v-if="viewContext !== 'porConfigurar'"
                      @click="openStatusModal(phase)"
                      class="btn-edit-phase"
                    >
                      Cambiar Estado
                    </button>
                  </div>
                </div>
              </div>
              <div class="phase-content">
                <div v-if="!phase.tasks || phase.tasks.length === 0" class="empty-state-inner">
                  <p>Esta fase no tiene tareas asignadas.</p>
                </div>
                <ul v-else class="tasks-list">
                  <li v-for="task in phase.tasks" :key="task.id" class="task-item">
                    <div class="task-card">
                      <div class="task-details">
                        <h3 class="task-title">{{ task.title }}</h3>
                        <p class="task-description">{{ task.description }}</p>
                        <div class="task-meta">
                          <span class="meta-item"><strong>Prioridad:</strong> {{ task.priority?.name }}</span>
                          <span class="meta-item"><strong>Estado:</strong> {{ task.status?.name }}</span>
                          <span class="meta-item"><strong>Inicio:</strong> {{ formatDate(task.startDate)}}</span>
                          <span class="meta-item"><strong>Límite:</strong> {{ formatDate(task.endDate) }}</span>
                          <span v-if="task.user" class="meta-item">
                            {{ console.log('GAGA',task) }}
                            <strong>Asignado a:</strong> {{ task.user.firstName }} {{ task.user.lastName }}
                          </span>
                        </div>
                      </div>
                      <div v-if="authStore.user.role === 'ROLE_ADMIN' || authStore.user.role === 'ROLE_COLABORADOR'"
                        class="task-actions">
                        <div class="actions-container">
                          <div class="actions-button" aria-label="Acciones de tarea">
                            <svg xmlns="http://www.w3.org/2000/svg" class="icon-settings" fill="none"
                              viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </div>
                          <div class="actions-dropdown">
                            {{ console.log("TASK",calculateAvailableStatuses(task)) }}
                            <div v-if="calculateAvailableStatuses(task).length > 0" class="status-changer">
                              <label :for="'status-select-' + task.id" class="status-label">Cambiar estado a:</label>
                              <select :id="'status-select-' + task.id" class="status-select"
                                @change="onStatusChange($event, task.id)">
                                <option value="">Seleccionar...</option>
                                <option v-for="status in calculateAvailableStatuses(task)" :key="status.id"
                                  :value="status.sortOrder">
                                  {{ status.name }}
                                </option>
                              </select>
                            </div>
                            <div v-else class="px-2">
                              La fase se encuentra actualmente en revisión por parte del administrador.
                            </div>

                            <template v-if="authStore.user.role === 'ROLE_ADMIN'">
                              <hr v-if="calculateAvailableStatuses(task).length > 0" class="separator" />
                              <button @click="handleUpdateTask(task)" class="dropdown-item">
                                Modificar tarea
                              </button>
                              <button @click="handleDeleteTask(task)" class="dropdown-item dropdown-item-danger">
                                Eliminar tarea
                              </button>
                            </template>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
                <button
                  v-if="authStore.user.role === 'ROLE_ADMIN'"
                  @click="onClickCreateTask(phase.id)"
                  class="btn-primary mt-4"
                >
                  Agregar Tarea a esta Fase
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UpdateProjectForm v-if="showUpdateForm" :visible="showUpdateForm" :project="project"
        @close="onUpdateFormClosed" />
      <DeleteProjectForm v-if="showDeleteConfirm" :visible="showDeleteConfirm" :projectId="project.id"
        @close="onDeleteConfirmClosed" />
      <CreateTaskForm
        v-if="showCreateTaskForm && project && selectedPhaseId"
        :visible="showCreateTaskForm"
        :projectId="projectId"
        :phaseId="selectedPhaseId"
        :assignedUserId="project.clientId"
        :estimatedEndDate="project.estimatedEndDate"
        :lastPhaseEndDate="getLastPhaseEndDate()"
        @close="onTaskFormClosed"
      />
      <UpdateTaskForm v-if="showUpdateTaskForm && selectedTask" :visible="showUpdateTaskForm"
        :estimatedEndDate="project.estimatedEndDate" :task="selectedTask" @close="onUpdateTaskFormClosed" />
      <DeleteTaskForm v-if="showDeleteTaskConfirm" :visible="showDeleteTaskConfirm"
        @close="onDeleteTaskConfirmClosed" />

      <div v-if="showAmountModal" class="modal-overlay">
        <div class="modal-container w-full max-w-md">
          <div class="modal-header">
            <h3 class="modal-title">Editar Monto de la Fase</h3>
            <button @click="closeAmountModal" class="modal-close-btn">&times;</button>
          </div>
          <form @submit.prevent="handleUpdateAmount">
            <div class="modal-body">
              <div class="form-group">
                <label for="phaseAmount" class="form-label">Nuevo Monto (S/)</label>
                <input id="phaseAmount" type="number" step="0.01" min="0" v-model.number="paymentForm.amount" class="form-input" required />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeAmountModal" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="paymentSubmitting">
                {{ paymentSubmitting ? 'Guardando...' : 'Guardar Monto' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div v-if="showStatusModal" class="modal-overlay">
        <div class="modal-container w-full max-w-md">
          <div class="modal-header">
            <h3 class="modal-title">Cambiar Estado de Pago</h3>
            <button @click="closeStatusModal" class="modal-close-btn">&times;</button>
          </div>
          <form @submit.prevent="handleUpdateStatus">
            <div class="modal-body">
              <div class="form-group">
                <label for="phasePaid" class="form-label">Nuevo Estado</label>
                <select id="phasePaid" v-model="paymentForm.paid" class="form-input">
                  <option :value="true">Pagado</option>
                  <option :value="false">Pendiente de Pago</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeStatusModal" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="paymentSubmitting">
                {{ paymentSubmitting ? 'Guardando...' : 'Guardar Estado' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue';
import TopBarProject from '@/components/layout/TopBarProject.vue';
import DeleteProjectForm from '@/components/project/DeleteProjectForm.vue';
import UpdateProjectForm from '@/components/project/UpdateProjectForm.vue';
import CreateTaskForm from '@/components/task/CreateTaskForm.vue';
import DeleteTaskForm from '@/components/task/DeleteTaskForm.vue';
import UpdateTaskForm from '@/components/task/UpdateTaskForm.vue';
import { getPhasesByProjectId, updatePhasePayment } from '@/services/phaseService';
import { deleteProject, getProjectById } from '@/services/projectService';
import { changeTaskStatus, deleteTask, getAllTaskStatuses, getTasksByProjectId } from '@/services/taskService';
import { getAllTypes } from '@/services/typeService';
import { useAuthStore } from '@/store/auth';
import { useNotificationStore } from '@/store/notifications';
import { formatDate } from '@/utils/format';
import { computed, onMounted, ref , watch, watchEffect} from 'vue';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const notify = useNotificationStore();
const projectId = Number(route.params.id);

const project = ref(null);
const loading = ref(true);
const tasks = ref([]);
const types = ref([]);
const phases = ref([]);
const taskStatuses = ref([]);
const selectedPhaseId = ref(null);
const showUpdateForm = ref(false);
const showDeleteConfirm = ref(false);
const showCreateTaskForm = ref(false);
const showUpdateTaskForm = ref(false);
const showDeleteTaskConfirm = ref(false);
const selectedTask = ref(null);
const showAmountModal = ref(false);
const showStatusModal = ref(false);
const paymentSubmitting = ref(false);
const selectedPhase = ref(null);
const paymentForm = ref({ amount: 0, paid: false });

const viewContext = computed(() => route.query.context);

const canViewPaymentInfo = computed(() => {
  if (!authStore.user || !project.value) return false;
  const role = authStore.user.role;

  // ADMIN y CONTADOR siempre pueden ver
  if (role === 'ROLE_ADMIN' || role === 'ROLE_CONTADOR' || role === 'ROLE_CLIENTE') return true;
  return false;
});


const getPaymentStatus = (phase) => {
  const now = new Date()
  const endDate = new Date(phase.endDate)

  if (phase.paid) {
    return "Pagado"
  }

  if (!isNaN(endDate)) {
    if (now > endDate) {
      return "Vencido"
    } else {
      return "Pendiente"
    }
  }

  return "Fecha inválida"
}

const phasesWithTasks = computed(() => {
  if (!phases.value.length) return [];
  const tasksMap = new Map(tasks.value.map(task => [task.id, task]));
  return phases.value.map(phase => ({
    ...phase,
    tasks: (phase.taskIds || []).map(taskId => tasksMap.get(taskId)).filter(Boolean),
    status: getPaymentStatus(phase)
  })).sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
});
watch(phasesWithTasks, () => {
  console.log('NANI?',[...phasesWithTasks.value]);
  console.log(!phasesWithTasks.value);
  console.log(phasesWithTasks.value.length === 0);
  console.log(!phasesWithTasks.value || phasesWithTasks.value.length === 0);
})
watchEffect(() => {
  console.log('PHASES',phases.value);

})

const projectTypeName = computed(() => types.value.find(t => t.id === project.value?.typeId)?.name || '');
const institutionNames = computed(() => project.value?.institutions?.map(inst => inst.name).join(', ') || 'No asignada');
const specialtyNames = computed(() => project.value?.specialties?.map(spec => spec.name).join(', ') || 'No asignada');

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount || 0);
};

async function fetchAllData() {
  loading.value = true;
  try {
    console.log('🔄 Iniciando carga de datos del proyecto:', projectId);

    const [projectData, tasksData, phasesData, typesData, taskStatusesData] = await Promise.all([
      getProjectById(projectId),
      getTasksByProjectId(projectId),
      getPhasesByProjectId(projectId),
      getAllTypes(),
      getAllTaskStatuses()
    ]);

    project.value = projectData;
    tasks.value = tasksData || [];
    phases.value = phasesData || [];
    types.value = Array.isArray(typesData.data) ? typesData.data : [];
    taskStatuses.value = taskStatusesData || [];

    console.log('Datos cargados correctamente:', {
      project: project.value?.name,
      totalTasks: tasks.value.length,
      totalPhases: phases.value.length,
      phasesWithTaskIds: phases.value.map(p => ({
        id: p.id,
        name: p.name,
        taskCount: (p.taskIds || []).length
      }))
    });
  } catch (err) {
    console.error('Error cargando datos del proyecto:', err);
    project.value = null;
    notify.show('Error al cargar los datos del proyecto.', 'error');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  authStore.initializeAuth();
  fetchAllData();
});

const goBack = () => router.back();
const onClickUpdate = () => showUpdateForm.value = true;
const onClickDelete = () => showDeleteConfirm.value = true;

const onUpdateFormClosed = async ({ updated }) => {
  showUpdateForm.value = false;
  if (updated) await fetchAllData();
};

const onDeleteConfirmClosed = async ({ confirmed }) => {
  showDeleteConfirm.value = false;
  if (confirmed) {
    try {
      await deleteProject(projectId);
      router.push({ name: 'home' });
    } catch (err) { console.error('Error eliminando proyecto:', err); }
  }
};

const onClickCreateTask = (phaseId) => {
  selectedPhaseId.value = phaseId;
  showCreateTaskForm.value = true;
};

const onTaskFormClosed = async ({ created, newTask }) => {
  console.log('📋 Cerrando formulario de tarea:', { created, taskId: newTask?.id });

  showCreateTaskForm.value = false;
  const phaseId = selectedPhaseId.value;
  selectedPhaseId.value = null;

  if (created) {
    console.log('🔄 Tarea creada, recargando datos...');

    // Agregar un pequeño delay para asegurar que el backend haya procesado todos los cambios
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      // Recargar datos del servidor
      await fetchAllData();

      console.log('✅ Vista actualizada después de crear tarea');

      // Verificar que la tarea esté asociada a la fase
      const updatedPhase = phases.value.find(p => p.id === phaseId);
      if (updatedPhase) {
        console.log('📌 Estado de la fase actualizada:', {
          phaseId: updatedPhase.id,
          phaseName: updatedPhase.name,
          taskIds: updatedPhase.taskIds,
          includesNewTask: updatedPhase.taskIds?.includes(newTask?.id)
        });
      }
    } catch (err) {
      console.error('❌ Error recargando datos después de crear tarea:', err);
      notify.show('La tarea se creó pero hubo un problema al actualizar la vista. Recarga la página.', 'warning');
    }
  }
};

const handleUpdateTask = (task) => {
  selectedTask.value = task;
  showUpdateTaskForm.value = true;
};

const handleDeleteTask = (task) => {
  selectedTask.value = task;
  showDeleteTaskConfirm.value = true;
};

const onUpdateTaskFormClosed = async ({ updated }) => {
  showUpdateTaskForm.value = false;
  selectedTask.value = null;
  if (updated) await fetchAllData();
};

const onDeleteTaskConfirmClosed = async ({ confirmed }) => {
  showDeleteTaskConfirm.value = false;
  if (confirmed && selectedTask.value) {
    try {
      await deleteTask(selectedTask.value.id);
      notify.show('Se ha eliminado la tarea', 'success');
      await fetchAllData();
    } catch (err) {
      console.error('Error eliminando tarea:', err);
      notify.show('Error al eliminar la tarea', 'error');
    }
  }
  selectedTask.value = null;
};

const calculateAvailableStatuses = (task) => {
  const fullCurrentStatus = taskStatuses.value.find(s => s.id === task.status?.id);
  if (!fullCurrentStatus) return [];
  const allStatuses = taskStatuses.value;
  const role = authStore.user.role;
  if (role === 'ROLE_ADMIN') {
    return allStatuses.filter(s => s.sortOrder !== fullCurrentStatus.sortOrder);
  } else if (role === 'ROLE_COLABORADOR') {
    if (fullCurrentStatus.sortOrder === 1)
      return allStatuses.filter(s => s.sortOrder === 2);

    if (fullCurrentStatus.sortOrder === 2)
      return allStatuses.filter(s => s.sortOrder === 3);

    // Rechazado -> En Proceso
    if (fullCurrentStatus.sortOrder === 5)
      return allStatuses.filter(s => s.sortOrder === 2);
  }
  return [];
};

const onStatusChange = (event, taskId) => {
  const newStatusSortOrder = event.target.value;
  if (newStatusSortOrder) {
    handleChangeTaskStatus({ taskId, newStatusSortOrder: Number(newStatusSortOrder) });
  }
};

async function handleChangeTaskStatus({ taskId, newStatusSortOrder }) {
  try {
    await changeTaskStatus(taskId, newStatusSortOrder);
    notify.show('Estado de la tarea actualizado con éxito', 'success');
    await fetchAllData(); // Recargamos todo para mantener consistencia
  } catch (err) {
    console.error('Error cambiando el estado de la tarea:', err);
    notify.show(err.response?.data?.message || 'Error al cambiar el estado', 'error');
  }
}

const getLastPhaseEndDate = () => {
  if (!phasesWithTasks.value || phasesWithTasks.value.length === 0) return null;
  return phasesWithTasks.value[phasesWithTasks.value.length - 1].endDate;
};

const openAmountModal = (phase) => {
  selectedPhase.value = phase;
  paymentForm.value.amount = phase.amount;
  showAmountModal.value = true;
};

const closeAmountModal = () => {
  showAmountModal.value = false;
  selectedPhase.value = null;
};

const handleUpdateAmount = async () => {
  if (!selectedPhase.value) return;
  paymentSubmitting.value = true;
  try {
    const payload = {
      amount: paymentForm.value.amount,
      paid: selectedPhase.value.paid
    };
    const updatedPhase = await updatePhasePayment(selectedPhase.value.id, payload);
    const phaseIndex = phases.value.findIndex(p => p.id === updatedPhase.id);
    if (phaseIndex !== -1) {
      phases.value[phaseIndex] = updatedPhase;
    }
    notify.show('Monto de la fase actualizado.', 'success');
    closeAmountModal();
  } catch (error) {
    console.error('Error al actualizar el monto:', error);
    notify.show(error.response?.data?.message || 'No se pudo actualizar el monto.', 'error');
  } finally {
    paymentSubmitting.value = false;
  }
};

const openStatusModal = (phase) => {
  selectedPhase.value = phase;
  paymentForm.value.paid = phase.paid;
  showStatusModal.value = true;
};

const closeStatusModal = () => {
  showStatusModal.value = false;
  selectedPhase.value = null;
};

const handleUpdateStatus = async () => {
  if (!selectedPhase.value) return;
  paymentSubmitting.value = true;
  try {
    const payload = {
      amount: selectedPhase.value.amount,
      paid: paymentForm.value.paid
    };
    const updatedPhase = await updatePhasePayment(selectedPhase.value.id, payload);
    const phaseIndex = phases.value.findIndex(p => p.id === updatedPhase.id);
    if (phaseIndex !== -1) {
        phases.value[phaseIndex] = updatedPhase;
    }
    notify.show('Estado de pago actualizado.', 'success');
    closeStatusModal();
  } catch (error) {
    console.error('Error al actualizar el estado:', error);
    notify.show(error.response?.data?.message || 'No se pudo actualizar el estado.', 'error');
  } finally {
    paymentSubmitting.value = false;
  }
};
</script>

<style scoped>
/* Estilos para las tarjetas de fase (originales restaurados) */
.phases-section .section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.phase-card {
  overflow: visible;
  background: #ffffff;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.phase-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.phase-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  color: white;
  padding: 1.5rem;
  border-bottom: none;
  border-top-left-radius: 1rem;
  border-top-right-radius: 1rem;
  overflow: hidden;
}
.phase-header.expired {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%);
  color: white;
  border-left: 4px solid #ff4d4d;
}

.phase-title {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

.phase-meta {
  color: #cbd5e1;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-top: 0.5rem;
}

.payment-status-badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  text-transform: uppercase;
}
.payment-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}
.btn-edit-phase {
  background-color: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  border: 1px solid #adbdd4;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-edit-phase:hover {
  background-color: rgba(255, 255, 255, 0.2);
  border-color: #94a3b8;
  color: white;
}

/* Estilos de modales y formularios */
.modal-overlay {
  position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.6);
  display: flex; align-items: center; justify-content: center; z-index: 100;
}
.modal-container {
  background-color: white; border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -2px rgba(0,0,0,.05);
  overflow: hidden;
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb;
}
.modal-title { font-size: 1.25rem; font-weight: 600; }
.modal-close-btn {
  font-size: 1.5rem; font-weight: bold; color: #9ca3af;
  background: none; border: none; cursor: pointer;
}
.modal-body { padding: 1.5rem; }
.modal-footer {
  display: flex; justify-content: flex-end; gap: 0.75rem;
  padding: 1rem 1.5rem; background-color: #f9fafb; border-top: 1px solid #e5e7eb;
}
.form-group { margin-bottom: 1.25rem; }
.form-label { display: block; font-weight: 500; margin-bottom: 0.5rem; color: #374151; }
.form-input {
  width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem;
  transition: border-color .2s, box-shadow .2s;
}
.form-input:focus {
  outline: none; border-color: #4f46e5;
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.3);
}
.btn {
  padding: 0.6rem 1.2rem; border-radius: 0.375rem; font-weight: 500;
  border: none; cursor: pointer; transition: background-color 0.2s;
}
.btn-primary { background-color: #34495e; color: white; }
.btn-primary:hover { background-color: #4a6572; }
.btn-primary:disabled { background-color: #95a5a6; cursor: not-allowed; }
.btn-secondary { background-color: #e5e7eb; color: #374151; }
.btn-secondary:hover { background-color: #d1d5db; }


/* Estilos genéricos y de layout (sin cambios) */
.container { max-width: 64rem; margin: auto; padding: 2rem 1rem; }
.project-container { background: white; border-radius: 0.75rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -1px rgba(0,0,0,.06); overflow: hidden; }
.project-header { background: #f8fafc; padding: 2rem; }
.project-title { font-size: 1.875rem; font-weight: 700; color: #1f2937; margin-bottom: 0.5rem; }
.project-description { font-size: 1.125rem; color: #4b5563; }
.project-details-card { margin: 1.5rem; padding: 1.5rem; border-radius: 0.5rem; border: 1px solid #e5e7eb; }
.details-title { font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem; }
.details-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; }
@media (min-width: 1024px) { .details-grid { grid-template-columns: repeat(3, 1fr); } }
.label { font-weight: 500; color: #6b7280; }
.phases-section { padding: 0 1.5rem 1.5rem; padding-bottom: 4rem; }
.section-title { font-size: 1.5rem; font-weight: 700; color: #1f2937; margin-bottom: 1.5rem; }
.phase-content { padding: 1.5rem; }
.tasks-list { list-style: none; padding: 0; margin: 0; }
.empty-state, .loading-text, .error-text { text-align: center; padding: 2rem; color: #6b7280; font-size: 1.125rem; }
.empty-state-inner { text-align: center; padding: 1rem; color: #6b7280; }
.task-item { position: relative; border: 1px solid #e5e7eb; border-radius: 0.5rem; margin-bottom: 1rem; background-color: #ffffff; transition: box-shadow 0.2s; }
.task-item:last-child { margin-bottom: 0; }
.task-item:hover { z-index: 20; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); }
.task-card { display: flex; justify-content: space-between; align-items: flex-start; padding: 1rem; gap: 1rem; }
.task-details { flex-grow: 1; }
.task-title { font-size: 1.1rem; font-weight: 600; color: #1f2937; }
.task-description { font-size: 0.9rem; color: #4b5563; margin-top: 0.25rem; margin-bottom: 0.75rem; }
.task-meta { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; font-size: 0.8rem; color: #6b7280; }
.task-actions { position: relative; flex-shrink: 0; }
.actions-container { position: relative; }
.actions-button { cursor: pointer; padding: 0.5rem; border-radius: 9999px; background-color: transparent; transition: background-color 0.2s; }
.actions-button:hover { background-color: #f3f4f6; }
.icon-settings { width: 1.5rem; height: 1.5rem; color: #6b7280; }
.actions-dropdown {
    /* Se mantienen los estilos de posicionamiento y apariencia */
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  z-index: 50;
  width: 220px;
  padding: 0.5rem 0;

  /* --- INICIO DE LA CORRECCIÓN --- */
  /* Por defecto, el menú es invisible y está ligeramente desplazado hacia arriba */
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);

  /* Transición para ocultar: se aplica un retraso de 0.2s antes de que se vuelva 'hidden' */
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0s linear 0.2s;
  /* --- FIN DE LA CORRECCIÓN --- */
}
.actions-container:hover .actions-dropdown {
    /* --- INICIO DE LA CORRECCIÓN --- */
  /* Al hacer hover, el menú se vuelve visible y vuelve a su posición original */
  opacity: 1;
  visibility: visible;
  transform: translateY(0);

  /* Transición para mostrar: se aplica sin retraso */
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0s linear 0s;
  /* --- FIN DE LA CORRECCIÓN --- */
 }
.status-changer { padding: 0.5rem 1rem; }
.status-label { display: block; font-size: 0.8rem; color: #374151; margin-bottom: 0.25rem; }
.status-select { width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 0.25rem; }
.separator { margin: 0.5rem 0; border-color: #e5e7eb; }
.dropdown-item { display: block; width: 100%; text-align: left; padding: 0.5rem 1rem; font-size: 0.9rem; color: #374151; background: none; border: none; cursor: pointer; }
.dropdown-item:hover { background-color: #f3f4f6; }
.dropdown-item-danger { color: #dc2626; }
.dropdown-item-danger:hover { background-color: #fee2e2; }

</style>
