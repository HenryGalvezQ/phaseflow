<!-- src/components/project-request/ProjectRequestFilterBar.vue -->
<template>
  <div class="filter-panel">
    <div class="search-row">
      <div class="search-input-wrapper">
        <svg class="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Escribe para buscar..."
          class="search-input"
        />
      </div>

      <div class="search-field-wrapper">
        <label for="search-field" class="field-label">en:</label>
        <select id="search-field" v-model="searchField" class="field-select">
          <option value="all">Todos</option>
          <option value="title">Título</option>
          <option value="proposedTopic">Tema propuesto</option>
          <option value="description">Descripción</option>
          <option value="clientName">Cliente</option>
        </select>
      </div>
    </div>

    <div class="status-filter-row">
      <span class="filter-label">Estado:</span>
      <div class="checkbox-group">
        <div class="checkbox-container">
          <input
            id="status-all"
            type="checkbox"
            v-model="selectAll"
            @change="handleSelectAll"
          />
          <label for="status-all">Todos</label>
        </div>

        <div
          v-for="status in availableStatuses"
          :key="status.value"
          class="checkbox-container"
        >
          <input
            :id="`status-${status.value}`"
            type="checkbox"
            :value="status.value"
            v-model="selectedStatuses"
          />
          <label :for="`status-${status.value}`">{{ status.label }}</label>
        </div>
      </div>
    </div>

    <div class="date-filter-row">
      <div class="date-filter-wrapper">
        <label for="date-from" class="filter-label">Desde:</label>
        <input
          id="date-from"
          type="date"
          v-model="dateFrom"
          class="date-input"
        />
      </div>

      <div class="date-filter-wrapper">
        <label for="date-to" class="filter-label">Hasta:</label>
        <input
          id="date-to"
          type="date"
          v-model="dateTo"
          class="date-input"
        />
      </div>

      <button
        @click="clearDateFilters"
        class="clear-dates-btn"
        :disabled="!dateFrom && !dateTo"
      >
        Limpiar fechas
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, defineProps, defineEmits } from 'vue';

/* ------------------------------------------------------------------ */
/* 1. PROPS Y EMITS */
/* ------------------------------------------------------------------ */
const props = defineProps({
  projectRequests: { type: Array, default: () => [] },
});

const emit = defineEmits(['update-filters', 'update-filtered-requests']);

/* ------------------------------------------------------------------ */
/* 2. ESTADOS DE LOS CONTROLES */
/* ------------------------------------------------------------------ */
const searchQuery = ref('');
// Se cambia el valor inicial a 'all' para que sea la opción por defecto
const searchField = ref('all');
const selectAll = ref(true);
const selectedStatuses = ref([]);

const availableStatuses = [
  { label: 'Pendiente', value: 'PENDIENTE' },
  { label: 'En Revisión', value: 'REVISANDO' },
  { label: 'Aprobado', value: 'APROBADO' },
  { label: 'Rechazado', value: 'RECHAZADO' },
];

const dateFrom = ref('');
const dateTo = ref('');

/* ------------------------------------------------------------------ */
/* 3. LÓGICA DE SINCRONIZACIÓN Y FILTRADO */
/* ------------------------------------------------------------------ */
const handleSelectAll = () => {
  if (selectAll.value) {
    selectedStatuses.value = [];
  }
};

watch(selectAll, (checked) => {
  if (checked) {
    selectedStatuses.value = [];
  }
});

watch(selectedStatuses, (list) => {
  if (list.length > 0) {
    selectAll.value = false;
  }
});

const clearDateFilters = () => {
  dateFrom.value = '';
  dateTo.value = '';
};

// Función auxiliar para extraer el nombre del cliente
const getClientName = (request) => {
  if (request.user) {
    return `${request.user.firstName} ${request.user.lastName}`;
  }
  return 'Cliente desconocido';
};

// Función auxiliar para filtrar por fechas
const isWithinDateRange = (requestDate) => {
  if (!dateFrom.value && !dateTo.value) return true;

  const requestDateObj = new Date(requestDate);
  const fromDate = dateFrom.value ? new Date(dateFrom.value) : null;
  const toDate = dateTo.value ? new Date(dateTo.value) : null;

  if (fromDate) fromDate.setHours(0, 0, 0, 0);
  if (toDate) toDate.setHours(23, 59, 59, 999);
  requestDateObj.setHours(0, 0, 0, 0);

  if (fromDate && requestDateObj < fromDate) return false;
  if (toDate && requestDateObj > toDate) return false;

  return true;
};

const filteredRequests = computed(() => {
  let result = props.projectRequests;

  // --- LÓGICA DE BÚSQUEDA ACTUALIZADA ---
  const term = searchQuery.value.toLowerCase().trim();
  if (term && searchField.value) {
    result = result.filter((request) => {
      if (searchField.value === 'all') {
        // Busca en todos los campos requeridos
        const valuesToSearch = [
          request.title,           // Nombre de la propuesta
          request.proposedTopic,   // Tema propuesto
          request.description,     // Descripción
          getClientName(request)   // Cliente
        ];
        return valuesToSearch.some((value) =>
          String(value || '').toLowerCase().includes(term)
        );
      } else {
        // Búsqueda por campo específico
        const value = searchField.value === 'clientName' 
          ? getClientName(request) 
          : request[searchField.value];
        return String(value || '').toLowerCase().includes(term);
      }
    });
  }

  // Filtro por estado
  if (!selectAll.value && selectedStatuses.value.length) {
    result = result.filter((request) => selectedStatuses.value.includes(request.status));
  }

  // Filtro por fechas
  if (dateFrom.value || dateTo.value) {
    result = result.filter((request) => isWithinDateRange(request.createdAt));
  }

  return result;
});

/* ------------------------------------------------------------------ */
/* 4. DISPARAR EVENTOS AL PADRE */
/* ------------------------------------------------------------------ */
const emitFilters = () => {
  emit('update-filters', {
    search: searchQuery.value,
    field: searchField.value,
    statuses: selectAll.value ? [] : selectedStatuses.value,
    dateFrom: dateFrom.value,
    dateTo: dateTo.value,
  });
};

watch(
  [searchQuery, searchField, selectedStatuses, selectAll, dateFrom, dateTo],
  emitFilters,
  { deep: true }
);

watch(
  filteredRequests,
  (list) => emit('update-filtered-requests', list),
  { immediate: true, deep: true }
);

watch(
  () => props.projectRequests,
  () => emit('update-filtered-requests', filteredRequests.value),
  { deep: true }
);
</script>

<style scoped>
.filter-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.search-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: #6b7280;
}

.search-input {
  width: 100%;
  padding: 12px 12px 12px 44px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
}

.search-field-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-direction: column;

  @media (width >=780px) {
    flex-direction: row;
  }
}

.field-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.field-select {
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  max-width: 90%;
}

.status-filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-direction: column;
  margin-bottom: 20px;

  @media (width >= 780px){
    flex-direction: row;
  }
}

.filter-label {
  font-size: 14px;
  color: #374151;
  font-weight: 600;
}

.checkbox-group {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.checkbox-container {
  display: flex;
  align-items: center;
  gap: 6px;
}

.checkbox-container input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.checkbox-container label {
  font-size: 14px;
  color: #374151;
  cursor: pointer;
}

.date-filter-row {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

.date-filter-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: 100%;

  @media (width >= 780px){
    flex-direction: row;
  }
}

.date-input {
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  max-width: 100%;
}

.date-input:focus {
  outline: none;
  border-color: #3b82f6;
}

.clear-dates-btn {
  padding: 8px 16px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-dates-btn:hover:not(:disabled) {
  background: #e5e7eb;
}

.clear-dates-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .search-row {
    flex-direction: column;
    align-items: stretch;
  }

  .checkbox-group {
    flex-direction: column;
    gap: 8px;
  }

  .date-filter-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
