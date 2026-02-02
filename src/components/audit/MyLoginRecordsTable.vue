<template>
  <div class="container">
    <h2 class="title">Mis Inicios de Sesión</h2>
    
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
              <th class="th">Fecha y Hora</th>
              <th class="th">Dirección IP</th>
            </tr>
          </thead>
          <tbody class="table-body">
            <tr v-for="record in records" :key="record.id" class="tr">
              <td class="td">{{ formatTimestamp(record.timestamp) }}</td>
              <td class="td td-secondary">{{ record.ipAddress }}</td>
            </tr>
            <tr v-if="records.length === 0">
              <td colspan="2" class="empty-state">
                No hay registros de inicio de sesión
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
            Mostrando <span class="bold">{{ currentPage * pageSize + 1 }}</span> a
            <span class="bold">{{ Math.min((currentPage + 1) * pageSize, totalElements) }}</span> de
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getMyLoginRecords } from '@/services/auditService';

const loading = ref(false);
const error = ref('');
const records = ref([]);
const currentPage = ref(0);
const pageSize = ref(20);
const totalPages = ref(0);
const totalElements = ref(0);

const loadRecords = async (page = 0) => {
  loading.value = true;
  error.value = '';
  try {
    const data = await getMyLoginRecords(page, pageSize.value);
    records.value = data.content;
    currentPage.value = data.number;
    totalPages.value = data.totalPages;
    totalElements.value = data.totalElements;
  } catch (err) {
    error.value = 'Error al cargar los registros de inicio de sesión';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page >= 0 && page < totalPages.value) {
    loadRecords(page);
  }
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

onMounted(() => {
  loadRecords();
});
</script>

<style scoped>
.container {
  padding: 1.5rem;
}

.title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1rem;
}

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

.tr:hover {
  background: #f9fafb;
}

.tr:not(:last-child) {
  border-bottom: 1px solid #e5e7eb;
}

.td {
  padding: 1rem 1.5rem;
  white-space: nowrap;
  font-size: 0.875rem;
  color: #111827;
}

.td-secondary {
  color: #4b5563;
}

.no-info {
  font-size: 0.75rem;
  color: #6b7280;
}

.empty-state {
  padding: 2rem 1.5rem;
  text-align: center;
  color: #6b7280;
}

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