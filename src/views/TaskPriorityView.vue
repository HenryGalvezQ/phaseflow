<template>
   <AppLayout>
      <div class="priorities-container">
    <!-- Header -->
    <div class="header">
      <h1 class="title">Gestión de Prioridades</h1>
      <div class="search-box">
        <input v-model="searchQuery" type="text" placeholder="Buscar.." class="search-input" />
      </div>
    </div>

    <div v-if="loading" class="loading">Cargando prioridades...</div>

    <div v-else-if="error" class="error">
      {{ error }}
    </div>

    <!-- Table -->
    <div v-else class="table-container">
      <table class="priorities-table">
        <thead>
          <tr>
            <th>Prioridad</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="priority in filteredPriorities" :key="priority.id">
            <td>{{ priority.name }}</td>
            <td>
              <div class="actions">
                <button
                  class="btn-action action-btn config"
                  @click="openEditModal(priority)"
                  title="Editar"
                ></button>
                <button
                  class="btn-action action-btn reject"
                  @click="deletePriority(priority.id)"
                  title="Eliminar"
                ></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-if="filteredPriorities.length === 0" class="empty-state">
        No se encontraron prioridades
      </div>
    </div>

     <button class="floating-action-button" @click="showCreateModal = true">
        <p>Crear Nueva Prioridad</p>
        <span class="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        </span>
      </button>

    <!-- Modales -->
    <AddTaskPriorityModal
      v-if="showCreateModal"
      @close="showCreateModal = false"
      @create-priority="handleCreatePriority"
    />

    <UpdateTaskPriorityModal
      v-if="showUpdateModal"
      @close="showUpdateModal = false"
      @update-priority="handleUpdatePriority"
      :priority-id="currentPriorityId"
    />
  </div>
   </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue'
import AddTaskPriorityModal from '@/components/task-priority/AddTaskPriorityModal.vue'
import UpdateTaskPriorityModal from '@/components/task-priority/UpdateTaskPriorityModal.vue'
import { createTaskPriority, deleteTaskPriority, getAllTaskPriorities, updateTaskPriority } from '@/services/taskPriorityService'
import { computed, onMounted, ref } from 'vue'

const priorities = ref([])
const showCreateModal = ref(false)
const showUpdateModal = ref(false)
const currentPriorityId = ref(null)
const searchQuery = ref('')
const loading = ref(true)
const error = ref(null)

const filteredPriorities = computed(() => {
  if (!searchQuery.value) return priorities.value

  const query = searchQuery.value.toLowerCase()
  return priorities.value.filter(priority =>
    priority.name.toLowerCase().includes(query)
  )
})

onMounted(() => {
  fetchPriorities()
})

async function fetchPriorities() {
  loading.value = true
  error.value = null

  try {
    const data = await getAllTaskPriorities()
    priorities.value = data
  } catch (err) {
    error.value = err.message
    console.error('Error al obtener prioridades:', err)
  } finally {
    loading.value = false
  }
}

function openEditModal(priority) {
  currentPriorityId.value = priority.id
  showUpdateModal.value = true
}

async function handleCreatePriority(priorityData) {
  try {
    const newTaskPriority = await createTaskPriority(priorityData)
    priorities.value.push(newTaskPriority)
    showCreateModal.value = false
  } catch (error) {
    console.error('Error al crear prioridad:', error)
  }
}

async function handleUpdatePriority(priorityData) {
  try {
    console.log({
      currentPriorityId,
      priorityData
    });

    const data = await updateTaskPriority(currentPriorityId.value, priorityData)
    priorities.value = priorities.value.map((p) => {
      if(p.id === data.id){
        return data
      }
      return p
    })

    showUpdateModal.value = false
  } catch (error) {
    console.error('Error al actualizar prioridad:', error)
  }
}

async function deletePriority(id) {
  if (!confirm('¿Estás seguro de eliminar esta prioridad?')) return

  try {
    await deleteTaskPriority(id)

    priorities.value = priorities.value.filter(p => p.id !== id)
  } catch (error) {
    console.error('Error al eliminar prioridad:', error)
  }
}

</script>

<style scoped>
.priorities-container {
  max-width: 1200px;
  margin: 0 auto;

  @media (width >= 480px) {
    padding: 2rem;
  }
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
}

.search-box {
  position: relative;
  width: 300px;
}

.search-input {
  width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.95rem;
}

.search-input:focus {
  outline: none;
  border-color: #4a90e2;
}

.loading,
.error {
  text-align: center;
  padding: 2rem;
  font-size: 1rem;
}

.error {
  color: #e74c3c;
}

.table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.priorities-table {
  width: 100%;
  border-collapse: collapse;

  & tr,th {
    text-align: center;
  }
}

.priorities-table thead {
  background-color: #f8f9fa;
}

.priorities-table th {
  padding: 1rem;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #4a90e2;
}

.priorities-table td {
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.priorities-table tbody tr:hover {
  background-color: #f8f9fa;
}

.actions {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.btn-action {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1rem;
}

/* Configurar */
.action-btn::before {
  content: "";
  width: 20px;
  height: 20px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  filter: brightness(0) invert(1);
}

.action-btn.config {
  background-color: #6366f1;
  color: white;
}

.action-btn.config:hover:not(:disabled) {
  background-color: #4f46e5;
}

.action-btn.config::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M20.71 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83l3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75L3 17.25z'/%3E%3C/svg%3E");
}

/* Rechazar */
.action-btn.reject {
  background-color: #ef4444;
  color: white;
}

.action-btn.reject:hover:not(:disabled) {
  background-color: #dc2626;
}

.action-btn.reject::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z'/%3E%3C/svg%3E");
}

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
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }

  .search-box {
    width: 100%;
  }

  .floating-action-button {
    font-size: 0.9rem;
  }
}
</style>
