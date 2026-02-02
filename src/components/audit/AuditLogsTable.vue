<template>
  <div class="container">
    <div class="header">
      <h2 class="title">Registro de Actividades</h2>
      <button @click="loadLogs(0)" class="btn-refresh">
        <svg class="icon-refresh" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Actualizar
      </button>
    </div>

    <!-- Filtros -->
    <div class="filters-panel">
      <h3 class="filters-title">Filtros</h3>
      <div class="filters-grid">
        <div>
          <label class="label">Tipo de Acción</label>
          <select v-model="filters.actionType" @change="applyFilters" class="select">
            <option value="">Todas las acciones</option>
            <option value="CREATE">Creación</option>
            <option value="UPDATE">Actualización</option>
            <option value="CHANGE">Cambio</option>
            <option value="DELETE">Eliminación</option>
          </select>
        </div>

        <div>
          <label class="label">Tipo de Elemento</label>
          <select v-model="filters.entityType" @change="applyFilters" class="select">
            <option value="">Todos los elementos</option>
            <option value="Project">Proyectos</option>
            <option value="Task">Tareas</option>
            <option value="Phase">Fases</option>
            <option value="User">Usuarios</option>
          </select>
        </div>

        <div>
          <label class="label">Usuario</label>
          <input 
            v-model="filters.username" 
            @input="applyFilters"
            type="text" 
            placeholder="Buscar por email..."
            class="input">
        </div>
      </div>

      <div class="filters-actions">
        <button @click="clearFilters" class="btn-clear">
          Limpiar filtros
        </button>
      </div>
    </div>
    
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
    </div>

    <div v-else-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-else>
      <div class="table-wrapper">
        <table class="table">
          <thead class="table-header">
            <tr>
              <th class="th">Usuario</th>
              <th class="th">Rol</th>
              <th class="th">Acción</th>
              <th class="th">Elemento Modificado</th>
              <th class="th">Hora</th>
              <th class="th">Detalles</th>
            </tr>
          </thead>
          <tbody class="table-body">
            <tr v-for="log in filteredLogs" :key="log.id" :class="getRowClass(log.action)">
              <td class="td">
                <div>
                  <div class="user-name">{{ extractName(log.username) }}</div>
                  <div class="user-email">{{ log.username }}</div>
                </div>
              </td>
              <td class="td">
                <span :class="getRoleBadgeClass(log.username)">
                  {{ getRoleFromEmail(log.username) }}
                </span>
              </td>
              <td class="td">
                <span :class="getActionBadgeClass(log.action)">
                  {{ getActionIcon(log.action) }} {{ formatAction(log.action) }}
                </span>
              </td>
              <td class="td">
                <div>
                  <div class="element-title">{{ getElementTitle(log) }}</div>
                  <div class="element-subtitle">{{ getElementSubtitle(log) }}</div>
                </div>
              </td>
              <td class="td td-secondary">
                {{ formatTimestamp(log.timestamp) }}
              </td>
              <td class="td">
                <button @click="showDetails(log)" class="btn-details">
                  Ver
                </button>
              </td>
            </tr>
            <tr v-if="filteredLogs.length === 0">
              <td colspan="6" class="empty-state">
                {{ filters.actionType || filters.entityType || filters.username ? 'No se encontraron registros con los filtros aplicados' : 'No hay registros de actividades' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div v-if="totalPages > 1" class="pagination">
        <div class="pagination-mobile">
          <button @click="changePage(currentPage - 1)" :disabled="currentPage === 0" class="btn">
            Anterior
          </button>
          <button @click="changePage(currentPage + 1)" :disabled="currentPage >= totalPages - 1" class="btn btn-next">
            Siguiente
          </button>
        </div>
        <div class="pagination-desktop">
          <p class="pagination-info">
            Mostrando <span class="bold">{{ Math.min(filteredLogs.length, 1) }}</span> a
            <span class="bold">{{ filteredLogs.length }}</span> de
            <span class="bold">{{ totalElements }}</span> resultados
          </p>
          <nav class="pagination-nav">
            <button @click="changePage(currentPage - 1)" :disabled="currentPage === 0" class="nav-btn nav-btn-prev">
              <span class="sr-only">Anterior</span>
              <svg class="icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd" />
              </svg>
            </button>
            <button @click="changePage(currentPage + 1)" :disabled="currentPage >= totalPages - 1" class="nav-btn nav-btn-next">
              <span class="sr-only">Siguiente</span>
              <svg class="icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
              </svg>
            </button>
          </nav>
        </div>
      </div>
    </div>

    <!-- Modal de detalles -->
    <div v-if="selectedLog" @click="closeDetails" class="modal-overlay">
      <div @click.stop class="modal">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Detalles de la Actividad</h3>
            <p class="modal-subtitle">{{ formatTimestamp(selectedLog.timestamp) }}</p>
          </div>
          <button @click="closeDetails" class="btn-close">
            <svg class="icon-close" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div class="modal-content">
          <div class="space-y">
            <!-- Resumen de la actividad -->
            <div class="activity-summary">
              <div class="activity-icon">
                <span class="icon-large">{{ getActionIcon(selectedLog.action) }}</span>
              </div>
              <div class="activity-details">
                <h4 class="activity-title">{{ getElementTitle(selectedLog) }}</h4>
                <p class="activity-subtitle">{{ getElementSubtitle(selectedLog) }}</p>
              </div>
            </div>

            <!-- Información general -->
            <div class="info-panel">
              <h4 class="info-title">Información General</h4>
              <div class="info-grid">
                <div>
                  <label class="info-label">Usuario</label>
                  <p class="info-value">{{ selectedLog.username }}</p>
                </div>
                <div>
                  <label class="info-label">Acción</label>
                  <p class="info-value"><span :class="getActionBadgeClass(selectedLog.action)">{{ formatAction(selectedLog.action) }}</span></p>
                </div>
                <div>
                  <label class="info-label">Tipo de Elemento</label>
                  <p class="info-value">{{ translateEntityType(selectedLog.entityType) }}</p>
                </div>
                <div>
                  <label class="info-label">ID del Elemento</label>
                  <p class="info-value">{{ selectedLog.entityId }}</p>
                </div>
              </div>
            </div>

            <!-- Detalles del elemento -->
            <div class="details-panel">
              <h4 class="details-title">Detalles del Elemento</h4>
              <div v-if="parsedDetails" class="details-content">
                <!-- Para Proyectos -->
                <template v-if="selectedLog.entityType === 'Project'">
                  <div class="details-grid">
                    <div>
                      <label class="details-label">Nombre del Proyecto</label>
                      <p class="details-value details-value-bold">{{ parsedDetails.name }}</p>
                    </div>
                    <div>
                      <label class="details-label">Estado</label>
                      <p class="details-value">
                        <span :class="getStatusBadge(parsedDetails.status)">{{ parsedDetails.status }}</span>
                      </p>
                    </div>
                  </div>
                  <div>
                    <label class="details-label">Descripción</label>
                    <p class="details-value">{{ parsedDetails.description || 'Sin descripción' }}</p>
                  </div>
                  <div class="details-grid">
                    <div>
                      <label class="details-label">Fecha de Inicio</label>
                      <p class="details-value">{{ formatDate(parsedDetails.startDate) }}</p>
                    </div>
                    <div>
                      <label class="details-label">Fecha Estimada de Fin</label>
                      <p class="details-value">{{ formatDate(parsedDetails.estimatedEndDate) }}</p>
                    </div>
                  </div>
                  <div>
                    <label class="details-label">Número de Tareas</label>
                    <p class="details-value">{{ parsedDetails.numTasks }} tarea{{ parsedDetails.numTasks !== 1 ? 's' : '' }}</p>
                  </div>
                  <div v-if="parsedDetails.institutions && parsedDetails.institutions.length">
                    <label class="details-label details-label-mb">Instituciones</label>
                    <div class="tags-wrapper">
                      <span v-for="inst in parsedDetails.institutions" :key="inst.id" class="tag tag-blue">
                        {{ inst.name }}
                      </span>
                    </div>
                  </div>
                  <div v-if="parsedDetails.specialties && parsedDetails.specialties.length">
                    <label class="details-label details-label-mb">Especialidades</label>
                    <div class="tags-wrapper">
                      <span v-for="spec in parsedDetails.specialties" :key="spec.id" class="tag tag-purple">
                        {{ spec.name }}
                      </span>
                    </div>
                  </div>
                </template>

                <!-- Para Tareas -->
                <template v-else-if="selectedLog.entityType === 'Task'">
                  <div class="details-grid">
                    <div>
                      <label class="details-label">Título de la Tarea</label>
                      <p class="details-value details-value-bold">{{ parsedDetails.title }}</p>
                    </div>
                    <div>
                      <label class="details-label">Estado</label>
                      <p class="details-value">
                        <span class="tag tag-blue">{{ parsedDetails.status?.name }}</span>
                      </p>
                    </div>
                  </div>
                  <div>
                    <label class="details-label">Descripción</label>
                    <p class="details-value">{{ parsedDetails.description }}</p>
                  </div>
                  <div class="details-grid-3">
                    <div>
                      <label class="details-label">Prioridad</label>
                      <p class="details-value">
                        <span :class="getPriorityBadge(parsedDetails.priority?.name)">
                          {{ parsedDetails.priority?.name }}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label class="details-label">Fecha de Inicio</label>
                      <p class="details-value">{{ formatDate(parsedDetails.startDate) }}</p>
                    </div>
                    <div>
                      <label class="details-label">Fecha de Fin</label>
                      <p class="details-value">{{ formatDate(parsedDetails.endDate) }}</p>
                    </div>
                  </div>
                  <div v-if="parsedDetails.user">
                    <label class="details-label">Asignado a</label>
                    <p class="details-value">
                      {{ parsedDetails.user.firstName }} {{ parsedDetails.user.lastName }} 
                      <span class="text-gray">({{ parsedDetails.user.email }})</span>
                    </p>
                  </div>
                </template>

                <!-- Para Fases -->
                <template v-else-if="selectedLog.entityType === 'Phase'">
                  <div class="details-grid">
                    <div>
                      <label class="details-label">Nombre de la Fase</label>
                      <p class="details-value details-value-bold">{{ parsedDetails.name }}</p>
                    </div>
                    <div>
                      <label class="details-label">Estado de Pago</label>
                      <p class="details-value">
                        <span :class="parsedDetails.paid ? 'tag-green' : 'tag-yellow'" class="tag">
                          {{ parsedDetails.paid ? 'Pagado' : 'Pendiente' }}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div class="details-grid-3">
                    <div>
                      <label class="details-label">Monto</label>
                      <p class="details-value details-value-bold">S/ {{ parsedDetails.amount?.toFixed(2) }}</p>
                    </div>
                    <div>
                      <label class="details-label">Fecha de Inicio</label>
                      <p class="details-value">{{ formatDate(parsedDetails.startDate) }}</p>
                    </div>
                    <div>
                      <label class="details-label">Fecha de Fin</label>
                      <p class="details-value">{{ formatDate(parsedDetails.endDate) }}</p>
                    </div>
                  </div>
                  <div v-if="parsedDetails.taskIds && parsedDetails.taskIds.length">
                    <label class="details-label">Tareas Asociadas</label>
                    <p class="details-value">{{ parsedDetails.taskIds.length }} tarea{{ parsedDetails.taskIds.length !== 1 ? 's' : '' }}</p>
                  </div>
                </template>

                <!-- Para otros tipos -->
                <template v-else>
                  <div v-for="(value, key) in parsedDetails" :key="key" class="detail-item">
                    <label class="details-label">{{ key }}</label>
                    <p class="details-value">{{ formatValue(value) }}</p>
                  </div>
                </template>
              </div>
            </div>

            <!-- JSON Raw -->
            <div class="json-panel">
              <button @click="showRawJson = !showRawJson" class="json-toggle">
                <span class="json-toggle-text">Ver JSON completo</span>
                <svg :class="['json-toggle-icon', showRawJson && 'json-toggle-icon-open']" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div v-show="showRawJson" class="json-content">
                <pre class="json-pre">{{ formatJSON(selectedLog.details) }}</pre>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeDetails" class="btn-modal-close">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getAllAuditLogs } from '@/services/auditService';

const loading = ref(false);
const error = ref('');
const logs = ref([]);
const currentPage = ref(0);
const pageSize = ref(20);
const totalPages = ref(0);
const totalElements = ref(0);
const selectedLog = ref(null);
const parsedDetails = ref(null);
const showRawJson = ref(false);

const filters = ref({
  actionType: '',
  entityType: '',
  username: ''
});

const filteredLogs = computed(() => {
  let filtered = logs.value;

  if (filters.value.actionType) {
    filtered = filtered.filter(log => log.action.startsWith(filters.value.actionType));
  }

  if (filters.value.entityType) {
    filtered = filtered.filter(log => log.entityType === filters.value.entityType);
  }

  if (filters.value.username) {
    filtered = filtered.filter(log => 
      log.username.toLowerCase().includes(filters.value.username.toLowerCase())
    );
  }

  return filtered;
});

const loadLogs = async (page = 0) => {
  loading.value = true;
  error.value = '';
  try {
    const data = await getAllAuditLogs(page, pageSize.value);
    logs.value = data.content;
    currentPage.value = data.number;
    totalPages.value = data.totalPages;
    totalElements.value = data.totalElements;
  } catch (err) {
    error.value = 'Error al cargar los registros de auditoría';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page >= 0 && page < totalPages.value) {
    loadLogs(page);
  }
};

const applyFilters = () => {};

const clearFilters = () => {
  filters.value = {
    actionType: '',
    entityType: '',
    username: ''
  };
};

const showDetails = (log) => {
  selectedLog.value = log;
  showRawJson.value = false;
  try {
    parsedDetails.value = JSON.parse(log.details);
  } catch {
    parsedDetails.value = null;
  }
};

const closeDetails = () => {
  selectedLog.value = null;
  parsedDetails.value = null;
};

const extractName = (email) => {
  const name = email.split('@')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
};

const translateEntityType = (type) => {
  const translations = {
    'Project': 'Proyecto',
    'Task': 'Tarea',
    'Phase': 'Fase',
    'User': 'Usuario'
  };
  return translations[type] || type;
};

const getElementTitle = (log) => {
  try {
    const details = JSON.parse(log.details);
    const entityType = translateEntityType(log.entityType);
    
    if (log.entityType === 'Project') {
      return `${entityType} "${details.name}"`;
    } else if (log.entityType === 'Task') {
      return `${entityType} "${details.title}"`;
    } else if (log.entityType === 'Phase') {
      return `${entityType} "${details.name}"`;
    } else if (log.entityType === 'User') {
      return `${entityType} "${details.firstName} ${details.lastName}"`;
    }
    
    return `${entityType} #${log.entityId}`;
  } catch {
    return `${translateEntityType(log.entityType)} #${log.entityId}`;
  }
};

const getElementSubtitle = (log) => {
  try {
    const details = JSON.parse(log.details);
    
    if (log.entityType === 'Project') {
      if (log.action === 'CREATE_PROJECT') {
        return `Nuevo proyecto asignado a ${details.numTasks} tarea${details.numTasks !== 1 ? 's' : ''}`;
      } else if (log.action === 'UPDATE_PROJECT') {
        return `Estado: ${details.status}`;
      } else if (log.action === 'DELETE_PROJECT') {
        return `Proyecto eliminado`;
      }
    } else if (log.entityType === 'Task') {
      if (log.action === 'CREATE_TASK') {
        const user = details.user;
        return `Asignada a ${user.firstName} ${user.lastName} - Prioridad: ${details.priority?.name}`;
      } else if (log.action === 'UPDATE_TASK') {
        return `Estado: ${details.status?.name}`;
      } else if (log.action === 'CHANGE_TASK_STATUS') {
        return `Estado: ${details.status?.name}`;
      } else if (log.action === 'DELETE_TASK') {
        return `Tarea eliminada`;
      }
    } else if (log.entityType === 'Phase') {
      if (log.action === 'CREATE_PHASE') {
        return `Monto: S/ ${details.amount?.toFixed(2)} - Estado: Pendiente`;
      } else if (log.action === 'UPDATE_PHASE_PAYMENT') {
        const statusText = details.paid ? 'Pagado' : 'Pendiente';
        return `S/ ${details.amount?.toFixed(2)} → Estado: ${statusText}`;
      } else if (log.action === 'UPDATE_PHASE') {
        return `Estado: ${details.paid ? 'Pagado' : 'Pendiente'}`;
      } else if (log.action === 'DELETE_PHASE') {
        return `Fase eliminada`;
      }
    } else if (log.entityType === 'User') {
      if (log.action === 'CREATE_USER') {
        return `Usuario creado: ${details.email}`;
      } else if (log.action === 'UPDATE_USER') {
        return `Información actualizada`;
      } else if (log.action === 'DELETE_USER') {
        return `Usuario eliminado`;
      }
    }
    
    return 'Ver detalles';
  } catch {
    return 'Ver detalles';
  }
};

const getRoleFromEmail = (email) => {
  if (email.includes('admin')) return 'Admin';
  if (email.includes('contador')) return 'Contador';
  if (email.includes('colab')) return 'Colaborador';
  return 'Usuario';
};

const getRoleBadgeClass = (email) => {
  const base = 'badge';
  if (email.includes('admin')) return `${base} badge-purple`;
  if (email.includes('contador')) return `${base} badge-yellow`;
  if (email.includes('colab')) return `${base} badge-indigo`;
  return `${base} badge-gray`;
};

const formatTimestamp = (timestamp) => {
  return new Date(timestamp).toLocaleString('es-PE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatAction = (action) => {
  const actionMap = {
    'CREATE_PROJECT': 'Creación de Proyecto',
    'UPDATE_PROJECT': 'Actualización de Proyecto',
    'DELETE_PROJECT': 'Eliminación de Proyecto',
    'CREATE_TASK': 'Creación de Tarea',
    'UPDATE_TASK': 'Actualización de Tarea',
    'DELETE_TASK': 'Eliminación de Tarea',
    'CHANGE_TASK_STATUS': 'Cambio del Estado de Tarea',
    'CREATE_PHASE': 'Creación de Fase',
    'UPDATE_PHASE': 'Actualización de Fase',
    'UPDATE_PHASE_PAYMENT': 'Actualización de Pago de Fase',
    'DELETE_PHASE': 'Eliminación Fase',
    'CREATE_USER': 'Creación de Usuario',
    'UPDATE_USER': 'Actualización de Usuario',
    'DELETE_USER': 'Eliminación de Usuario'
  };
  return actionMap[action] || action;
};

const getActionIcon = (action) => {
  if (action.startsWith('CREATE')) return '➕';
  if (action.startsWith('UPDATE') || action.startsWith('CHANGE')) return '✏️';
  if (action.startsWith('DELETE')) return '🗑️';
  return '📝';
};

const getActionBadgeClass = (action) => {
  const base = 'badge';
  if (action.startsWith('CREATE')) return `${base} badge-green`;
  if (action.startsWith('UPDATE') || action.startsWith('CHANGE')) return `${base} badge-blue`;
  if (action.startsWith('DELETE')) return `${base} badge-red`;
  return `${base} badge-gray`;
};

const getRowClass = (action) => {
  if (action.startsWith('CREATE')) return 'tr-create';
  if (action.startsWith('UPDATE') || action.startsWith('CHANGE')) return 'tr-update';
  if (action.startsWith('DELETE')) return 'tr-delete';
  return 'tr';
};

const getStatusBadge = (status) => {
  const statusMap = {
    'Pendiente': 'badge-yellow',
    'En Proceso': 'badge-blue',
    'Completado': 'badge-green',
    'Cancelado': 'badge-red'
  };
  return `badge ${statusMap[status] || 'badge-gray'}`;
};

const getPriorityBadge = (priority) => {
  const priorityMap = {
    'Alta': 'badge-red',
    'Media': 'badge-yellow',
    'Baja': 'badge-green'
  };
  return `badge ${priorityMap[priority] || 'badge-gray'}`;
};

const formatJSON = (jsonString) => {
  try {
    const obj = JSON.parse(jsonString);
    return JSON.stringify(obj, null, 2);
  } catch {
    return jsonString;
  }
};

const formatValue = (value) => {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
};

onMounted(() => {
  loadLogs();
});
</script>

<style scoped>
.container {
  padding: 1.5rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.btn-refresh {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 0.375rem;
  color: #374151;
  background: white;
}

.btn-refresh:hover {
  background: #f9fafb;
}

.icon-refresh {
  height: 1rem;
  width: 1rem;
  margin-right: 0.5rem;
}

/* Filtros */
.filters-panel {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.filters-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.75rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 768px) {
  .filters-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.label {
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.25rem;
}

.select, .input {
  width: 100%;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  font-size: 0.875rem;
  padding: 0.5rem 0.75rem;
}

.select:focus, .input:focus {
  outline: none;
  border-color: #6366f1;
  ring: 2px;
  ring-color: #6366f1;
}

.filters-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

.btn-clear {
  font-size: 0.875rem;
  color: #4f46e5;
  font-weight: 500;
}

.btn-clear:hover {
  color: #3730a3;
}

/* Loading y Error */
.loading-container {
  display: flex;
  justify-content: center;
  padding: 3rem 0;
}

.spinner {
  animation: spin 1s linear infinite;
  border-radius: 50%;
  height: 3rem;
  width: 3rem;
  border-bottom: 2px solid #4f46e5;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
}

/* Tabla */
.table-wrapper {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  background: #f9fafb;
}

.th {
  padding: 0.75rem 1.5rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e5e7eb;
}

.table-body {
  background: white;
}

.tr {
  border-bottom: 1px solid #e5e7eb;
}

.tr:hover {
  background: #f9fafb;
}

.tr-create {
  background: #f0fdf4;
}

.tr-create:hover {
  background: #dcfce7;
}

.tr-update {
  background: #eff6ff;
}

.tr-update:hover {
  background: #dbeafe;
}

.tr-delete {
  background: #fef2f2;
}

.tr-delete:hover {
  background: #fee2e2;
}

.td {
  padding: 1rem 1.5rem;
  font-size: 0.875rem;
  color: #111827;
}

.td-secondary {
  color: #4b5563;
}

.user-name {
  font-weight: 500;
  color: #111827;
}

.user-email {
  font-size: 0.75rem;
  color: #6b7280;
}

.element-title {
  font-weight: 500;
  color: #111827;
  font-size: 0.875rem;
}

.element-subtitle {
  color: #6b7280;
  font-size: 0.875rem;
}

.btn-details {
  color: #4f46e5;
  font-weight: 500;
}

.btn-details:hover {
  color: #3730a3;
}

.empty-state {
  padding: 2rem 1.5rem;
  text-align: center;
  color: #6b7280;
}

/* Badges */
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.badge-green {
  background: #dcfce7;
  color: #166534;
}

.badge-blue {
  background: #dbeafe;
  color: #1e40af;
}

.badge-red {
  background: #fee2e2;
  color: #991b1b;
}

.badge-yellow {
  background: #fef3c7;
  color: #92400e;
}

.badge-purple {
  background: #f3e8ff;
  color: #6b21a8;
}

.badge-indigo {
  background: #e0e7ff;
  color: #3730a3;
}

.badge-gray {
  background: #f3f4f6;
  color: #374151;
}

/* Paginación */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #e5e7eb;
  background: white;
  padding: 0.75rem 1rem;
  margin-top: 1rem;
}

.pagination-mobile {
  display: flex;
  flex: 1;
  justify-content: space-between;
}

.btn {
  display: inline-flex;
  align-items: center;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  background: white;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.btn:hover:not(:disabled) {
  background: #f9fafb;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-next {
  margin-left: 0.75rem;
}

.pagination-desktop {
  display: none;
}

.pagination-info {
  font-size: 0.875rem;
  color: #374151;
}

.bold {
  font-weight: 500;
}

.pagination-nav {
  display: inline-flex;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.nav-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem;
  color: #9ca3af;
  border: 1px solid #d1d5db;
}

.nav-btn:hover:not(:disabled) {
  background: #f9fafb;
}

.nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-btn-prev {
  border-radius: 0.375rem 0 0 0.375rem;
}

.nav-btn-next {
  border-radius: 0 0.375rem 0.375rem 0;
}

.icon {
  height: 1.25rem;
  width: 1.25rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  overflow-y: auto;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal {
  position: relative;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  max-width: 48rem;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  position: sticky;
  top: 0;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.modal-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.btn-close {
  color: #9ca3af;
}

.btn-close:hover {
  color: #4b5563;
}

.icon-close {
  height: 1.5rem;
  width: 1.5rem;
}

.modal-content {
  padding: 1rem 1.5rem;
}

.space-y > * + * {
  margin-top: 1rem;
}

/* Activity Summary */
.activity-summary {
  background: linear-gradient(to right, #eef2ff, #eff6ff);
  border-radius: 0.5rem;
  padding: 1rem;
  border: 1px solid #c7d2fe;
  display: flex;
  gap: 0.75rem;
}

.activity-icon {
  flex-shrink: 0;
}

.icon-large {
  font-size: 1.875rem;
}

.activity-details {
  flex: 1;
}

.activity-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.activity-subtitle {
  font-size: 0.875rem;
  color: #4b5563;
  margin-top: 0.25rem;
}

/* Info Panel */
.info-panel {
  background: #f9fafb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.info-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
}

.info-value {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #111827;
}

/* Details Panel */
.details-panel {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.details-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.details-content > * + * {
  margin-top: 0.75rem;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.details-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.details-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
}

.details-label-mb {
  margin-bottom: 0.5rem;
}

.details-value {
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #111827;
}

.details-value-bold {
  font-weight: 500;
}

.text-gray {
  color: #6b7280;
}

.detail-item {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.5rem;
}

.detail-item:last-child {
  border-bottom: none;
}

/* Tags */
.tags-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.tag-blue {
  background: #dbeafe;
  color: #1e40af;
}

.tag-purple {
  background: #f3e8ff;
  color: #6b21a8;
}

.tag-green {
  background: #dcfce7;
  color: #166534;
}

.tag-yellow {
  background: #fef3c7;
  color: #92400e;
}

/* JSON Panel */
.json-panel {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.json-toggle {
  width: 100%;
  padding: 0.75rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: left;
  transition: background-color 0.15s;
}

.json-toggle:hover {
  background: #f3f4f6;
}

.json-toggle-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.json-toggle-icon {
  height: 1.25rem;
  width: 1.25rem;
  color: #6b7280;
  transition: transform 0.2s;
}

.json-toggle-icon-open {
  transform: rotate(180deg);
}

.json-content {
  padding: 0 1rem 1rem 1rem;
}

.json-pre {
  background: #1f2937;
  color: #10b981;
  border-radius: 0.5rem;
  padding: 1rem;
  font-size: 0.75rem;
  overflow-x: auto;
}

/* Modal Footer */
.modal-footer {
  position: sticky;
  bottom: 0;
  background: #f9fafb;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.btn-modal-close {
  width: 100%;
  display: inline-flex;
  justify-content: center;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  padding: 0.5rem 1rem;
  background: white;
  font-weight: 500;
  color: #374151;
}

.btn-modal-close:hover {
  background: #f9fafb;
}

@media (min-width: 640px) {
  .pagination-mobile {
    display: none;
  }

  .pagination-desktop {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
  }

  .pagination {
    padding: 0.75rem 1.5rem;
  }
}
</style>