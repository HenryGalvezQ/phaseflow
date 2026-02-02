<template>
  <AppLayout>
    <div class="task-management-container">
      <div class="header">
        <h1 class="title">Gestión de Estados de Tareas</h1>
      </div>

      <div class="tabs-container">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'statuses' }"
          @click="activeTab = 'statuses'"
        >
          Estados
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'transitions' }"
          @click="activeTab = 'transitions'"
        >
          Transiciones
        </button>
      </div>

      <div v-if="activeTab === 'statuses'" class="tab-content">
        <div class="content-header">
          <h2 class="section-title">Estados de Tareas</h2>
          <div class="search-box">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar estado..."
              class="search-input"
            />
          </div>
        </div>

        <div v-if="loadingStatuses" class="loading">Cargando estados...</div>
        <div v-else-if="errorStatuses" class="error">{{ errorStatuses }}</div>

        <div v-else class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th class="text-center">Estado</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="status in filteredStatuses" :key="status.id">
                <td class="text-center">{{ status.name }}</td>
                <td class="text-center">
                  <div class="actions justify-center">
                    <button
                      class="action-btn config"
                      @click="handleShowUpdateStatusModal(status)"
                      title="Editar"
                    ></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="filteredStatuses.length === 0" class="empty-state">
            No se encontraron estados de tareas
          </div>
        </div>

        <button class="floating-action-button" @click="handleShowCreateStatusModal">
          <p>Crear Nuevo Estado</p>
        <span class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        </span>
        </button>
      </div>

      <div v-if="activeTab === 'transitions'" class="tab-content">
        <div class="content-header">
          <h2 class="section-title">Transiciones de Estados</h2>
          <div class="search-box">
            <input
              v-model="searchTransition"
              type="text"
              placeholder="Buscar transición..."
              class="search-input"
            />
          </div>
        </div>

        <div v-if="loadingTransitions" class="loading">Cargando transiciones...</div>
        <div v-else-if="errorTransitions" class="error">{{ errorTransitions }}</div>

        <div v-else class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th class="text-center">Estado Origen</th>
                <th class="text-center">Estado Destino</th>
                <th class="text-center">Rol Permitido</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transition in filteredTransitions" :key="transition.id">
                <td class="text-center">
                  <span class="status-badge from">{{ transition.fromStatusName }}</span>
                </td>
                <td class="text-center">
                  <span class="status-badge to">{{ transition.toStatusName }}</span>
                </td>
                <td class="text-center">
                  <span class="role-badge">{{ transition.roleName }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="filteredTransitions.length === 0" class="empty-state">
            No se encontraron transiciones
          </div>
        </div>
      </div>
    </div>

    <EditTaskStatusModal
      v-if="showEditStatusModal"
      :status="selectedStatus"
      @close="showEditStatusModal = false"
      @updated="handleStatusUpdated"
    />

  </AppLayout>
</template>

<script setup>
import AppLayout from "@/components/layout/AppLayout.vue";
import EditTaskStatusModal from "@/components/task-status/EditTaskStatusModal.vue";
import { getAllTaskStatus } from "@/services/taskStatusService";
import { getAllTransitions } from "@/services/taskStatusTransitionService";
import { computed, onMounted, ref } from "vue";

// Tab State
const activeTab = ref("statuses");

// Estados State
const statuses = ref([]);
const searchQuery = ref("");
const loadingStatuses = ref(false);
const errorStatuses = ref(null);
const showEditStatusModal = ref(false);
const selectedStatus = ref(null);

// Transiciones State
const transitions = ref([]);
const searchTransition = ref("");
const loadingTransitions = ref(false);
const errorTransitions = ref(null);

// Computed - Estados
const filteredStatuses = computed(() => {
  if (!searchQuery.value) return statuses.value;
  const query = searchQuery.value.toLowerCase();
  return statuses.value.filter((s) => s.name?.toLowerCase().includes(query));
});

// Computed - Transiciones
const filteredTransitions = computed(() => {
  if (!searchTransition.value) return transitions.value;
  const query = searchTransition.value.toLowerCase();
  return transitions.value.filter(
    (t) =>
      t.fromStatusName?.toLowerCase().includes(query) ||
      t.toStatusName?.toLowerCase().includes(query) ||
      t.roleName?.toLowerCase().includes(query)
  );
});

// Methods - Estados
function handleShowUpdateStatusModal(status) {
  selectedStatus.value = status;
  showEditStatusModal.value = true;
}

async function fetchStatuses() {
  loadingStatuses.value = true;
  errorStatuses.value = null;
  try {
    const response = await getAllTaskStatus();
    statuses.value = (response.data || []).sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    errorStatuses.value = "Error al cargar los estados";
  } finally {
    loadingStatuses.value = false;
  }
}

function handleStatusUpdated() {
  fetchStatuses();
  showEditStatusModal.value = false;
  selectedStatus.value = null;
}

// Methods - Transiciones
async function fetchTransitions() {
  loadingTransitions.value = true;
  errorTransitions.value = null;
  try {
    const response = await getAllTransitions();
    transitions.value = response.data || [];
  } catch (err) {
    errorTransitions.value = "Error al cargar las transiciones";
  } finally {
    loadingTransitions.value = false;
  }
}

onMounted(() => {
  fetchStatuses();
  fetchTransitions();
});
</script>

<style scoped>
/* Estilos auxiliares para centrar contenido */
.text-center {
  text-align: center;
}
.justify-center {
  justify-content: center;
}

.task-management-container {
  max-width: 1200px;
  margin: 0 auto;

  @media (width >= 480px){
    padding: 2rem;
  }
}

.header {
  margin-bottom: 1.5rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}

/* Tabs */
.tabs-container {
  display: flex;
  gap: 0;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background: transparent;
  border: none;
  font-size: 1rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  position: relative;
  transition: color 0.3s;
}

.tab-btn:hover {
  color: #4a90e2;
}

.tab-btn.active {
  color: #4a90e2;
}

.tab-btn.active::after {
  content: "";
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #4a90e2;
}

/* Content */
.tab-content {
  position: relative;
  min-height: 400px;
}

.content-header {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  gap: 10px;

   @media (width >= 480px) {
    flex-direction: row;
    justify-content: space-between;
  }
}

.section-title {
  font-size: 1.1rem;
  font-weight: 500;
  color: #333;
}

.search-box {
  width: 300px;
  max-width: 100%;
}

.search-input {
  width: 100%;
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.loading, .error {
  text-align: center;
  padding: 2rem;
}

.error {
  color: #e74c3c;
}

/* Table */
.table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background-color: #f8f9fa;
}

.data-table th {
  padding: 1rem;
  /* CORREGIDO: Se cambió de 'left' a 'center' para alinear los encabezados */
  text-align: center;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #4a90e2;
}

.data-table td {
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.data-table tbody tr:hover {
  background-color: #f8f9fa;
}

/* Badges */
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.from {
  background-color: #fef3c7;
  color: #92400e;
}

.status-badge.to {
  background-color: #d1fae5;
  color: #065f46;
}

.role-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  background-color: #e0e7ff;
  color: #3730a3;
}

/* Actions */
.actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.action-btn::before {
  content: "";
  width: 18px;
  height: 18px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.action-btn.config {
  background-color: #6366f1;
}

.action-btn.config:hover {
  background-color: #4f46e5;
}

.action-btn.config::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z'/%3E%3C/svg%3E");
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
}

/* FAB */
.floating-action-button {
  padding: 12px;
  color: #fff;
  font-weight: 600;
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #3b82f6;
  border-radius: 100%;
  transition: background 0.3s;

   @media (width >= 480px) {
        padding: 16px 14px;
        border-radius: unset;
    }

    & p {
      display: none;

      @media (width >= 480px) {
        display: block;
      }
  }

  & .icon {
      @media (width >= 480px) {
        display: none;;
      }
  }
}

.floating-action-button:hover {
  background: #2563eb;
  transform: translateY(-2px);
}
</style>
