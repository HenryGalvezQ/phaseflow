<!-- src/components/task/TaskList.vue -->
<template>
  <div class="tasks-section">
    <h2 class="section-title">Tareas del Proyecto</h2>
    <div v-if="!tasks || tasks.length === 0" class="empty-state">
      <p>No hay tareas asignadas para este proyecto.</p>
    </div>
    <ul v-else class="tasks-list">
      <li
        v-for="task in tasks"
        :key="task.id"
        class="task-item"
      >
         <div class="task-card">
          <div class="task-details">
            <h3 class="task-title">{{ task.title }}</h3>
            <p class="task-description">{{ task.description }}</p>
            <div class="task-meta">
              <span class="meta-item"><strong>Prioridad:</strong> {{ task.priority?.name }}</span>
              <span class="meta-item"><strong>Estado:</strong> {{ task.status?.name }}</span>
               <span class="meta-item"><strong>Inicio:</strong> {{ task.startDate }}</span>
              <span class="meta-item"><strong>Límite:</strong> {{ task.endDate }}</span>
              <span v-if="task.user" class="meta-item">
                <strong>Asignado a:</strong> {{ task.user.firstName }} {{ task.user.lastName }}
              </span>
            </div>
           </div>
          
          <div v-if="authStore.user.role === 'ROLE_ADMIN' || authStore.user.role === 'ROLE_COLABORADOR'" class="task-actions">
            <div class="actions-container">
              <div class="actions-button" aria-label="Acciones de tarea">
                <svg xmlns="http://www.w3.org/2000/svg" class="icon-settings" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                     d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0 -3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div class="actions-dropdown">
                
                <div v-if="calculateAvailableStatuses(task).length > 0" class="status-changer">
                    <label :for="'status-select-' + task.id" class="status-label">Cambiar estado a:</label>
                    <select
                        :id="'status-select-' + task.id"
                        class="status-select"
                        @change="onStatusChange($event, task.id)"
                    >
                        <option value="">Seleccionar...</option>
                        <option v-for="status in calculateAvailableStatuses(task)" :key="status.id" :value="status.sortOrder">
                            {{ status.name }}
                        </option>
                    </select>
                </div>
                
                <template v-if="authStore.user.role === 'ROLE_ADMIN'">
                    <hr v-if="calculateAvailableStatuses(task).length > 0" class="separator"/>
                    <button @click="onUpdateTask(task)" class="dropdown-item">
                      Modificar tarea
                    </button>
                    <button @click="onDeleteTask(task)" class="dropdown-item dropdown-item-danger">
                      Eliminar tarea
                    </button>
                </template>
              </div>
            </div>
           </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/store/auth';

const props = defineProps({
  tasks: {
    type: Array,
    required: true,
    default: () => [],
  },
  taskStatuses: {
    type: Array,
    required: true,
    default: () => [],
  }
});

const emit = defineEmits(['update-task', 'delete-task', 'change-task-status']);

const authStore = useAuthStore();

const onUpdateTask = (task) => {
  emit('update-task', task);
};

const onDeleteTask = (task) => {
  emit('delete-task', task);
};

// Lógica de negocio para determinar los siguientes estados permitidos
function calculateAvailableStatuses(task) {
  // SOLUCIÓN: Buscar el estado completo (con sortOrder) en la lista maestra
  // usando el ID del estado de la tarea actual.
  const fullCurrentStatus = props.taskStatuses.find(s => s.id === task.status?.id);
  
  if (!fullCurrentStatus) {
    return []; // No se encontró el estado actual, no se muestran opciones
  }
  
  const currentSortOrder = fullCurrentStatus.sortOrder;
  const allStatuses = props.taskStatuses;
  const role = authStore.user.role;
  let result = [];

  if (role === 'ROLE_ADMIN') {
    result = allStatuses.filter(s => s.sortOrder !== currentSortOrder);
  } else if (role === 'ROLE_COLABORADOR') {
    if (currentSortOrder === 1) {
      result = allStatuses.filter(s => s.sortOrder === 2);
    } else if (currentSortOrder === 2) {
      result = allStatuses.filter(s => s.sortOrder === 3);
    }
  }


  return result;
};


const onStatusChange = (event, taskId) => {
  const newStatusSortOrder = event.target.value;
  if (newStatusSortOrder) {
    emit('change-task-status', { taskId, newStatusSortOrder: Number(newStatusSortOrder) });
  }
};
</script>

<style scoped>
/* Estilos para el cambio de estado */
.status-changer { padding: 0.5rem; background-color: #f9fafb; }
.status-label { display: block; font-size: 0.75rem; font-weight: 500; color: #4b5563; margin-bottom: 0.25rem; }
.status-select { width: 100%; padding: 0.5rem; border: 1px solid #d1d5db; border-radius: 0.375rem; font-size: 0.875rem; background-color: white; cursor: pointer; }
.separator { margin: 0.5rem 0; border-top: 1px solid #e5e7eb; }

/* Estilos de la tarjeta de tarea */
.tasks-section { margin-top: 2rem; }
.section-title { font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem; }
.empty-state { text-align: center; padding: 2rem; background-color: #f9fafb; border-radius: 0.5rem; }
.tasks-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem; }
.task-item { background-color: white; border: 1px solid #e5e7eb; border-radius: 0.5rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.task-card { padding: 1rem; display: flex; justify-content: space-between; align-items: flex-start; }
.task-details { flex-grow: 1; }
.task-title { font-size: 1.125rem; font-weight: 600; }
.task-description { color: #4b5563; margin-top: 0.25rem; }
.task-meta { margin-top: 1rem; display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.875rem; }
.meta-item { color: #374151; }

/* Contenedor de acciones para activar el hover */
.actions-container {
  position: relative;
}

/* El dropdown ahora se oculta por defecto y aparece con el hover en el contenedor */
.actions-container .actions-dropdown {
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);
  border: 1px solid #e5e7eb;
  z-index: 10;
  min-width: 180px;
  overflow: hidden;
  /* Control de visibilidad para el hover */
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
}

.actions-container:hover .actions-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.task-actions { margin-left: 1rem; }
.actions-button { background: none; border: none; padding: 0.25rem; }
.icon-settings { width: 1.5rem; height: 1.5rem; color: #6b7280; }
.dropdown-item { display: block; width: 100%; text-align: left; padding: 0.75rem 1rem; font-size: 0.875rem; background: none; border: none; cursor: pointer; }
.dropdown-item:hover { background-color: #f9fafb; }
.dropdown-item-danger { color: #dc2626; }
.dropdown-item-danger:hover { background-color: #fee2e2; }
</style>