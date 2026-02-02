<!-- src/components/project/ProjectFilterBar.vue -->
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
          <option value="name">Título</option>
          <option value="description">Descripción</option>
          <option v-if="props.isAdminView" value="clientName">Cliente</option>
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

    <div v-if="props.isAdminView" class="secondary-filter-row">
      <div class="filter-select-wrapper">
        <label for="institution-filter" class="filter-label">Institución:</label>
        <select
          id="institution-filter"
          v-model="selectedInstitution"
          class="field-select"
        >
          <option value="">Todas</option>
           <option
            v-for="inst in institutions"
            :key="inst.id"
            :value="inst.id"
          >
            {{ inst.name }}
          </option>
        </select>
      </div>

      <div class="filter-select-wrapper">
         <label for="specialty-filter" class="filter-label">Especialidad:</label>
        <select
          id="specialty-filter"
          v-model="selectedSpecialty"
          class="field-select"
        >
          <option value="">Todas</option>
          <option
            v-for="spec in specialties"
            :key="spec.id"
             :value="spec.id"
          >
            {{ spec.name }}
          </option>
        </select>
      </div>

      <div class="filter-select-wrapper">
        <label for="type-filter" class="filter-label">Tipo:</label>
        <select id="type-filter" v-model="selectedType" class="field-select">
          <option value="">Todos</option>
           <option
            v-for="type in types"
            :key="type.id"
            :value="type.id"
          >
            {{ type.name }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps({
  institutions: { type: Array, default: () => [] },
  specialties:  { type: Array, default: () => [] },
  types:        { type: Array, default: () => [] },
  projects:     { type: Array, default: () => [] },
  isAdminView:  { type: Boolean, default: false }
});

const emit = defineEmits([
  'update-filters',
  'update-filtered-projects'
]);

const route = useRoute();

// Estados de los controles
const searchQuery  = ref('');
const searchField  = ref('name');
const selectAll        = ref(true);
const selectedStatuses = ref([]);
const availableStatuses = [
  { label: 'Pendiente',    value: 'Pendiente'   },
  { label: 'En Progreso',  value: 'En Progreso' },
  { label: 'Completado',   value: 'Completado'  },
  { label: 'Cancelado',    value: 'Cancelado'   },
];
const selectedInstitution = ref('');
const selectedSpecialty   = ref('');
const selectedType        = ref('');

onMounted(() => {
  if (route.query.typeId) {
    // Si existe un typeId en la URL, se asigna al 'select' del filtro
    selectedType.value = Number(route.query.typeId);
  }
  console.log(route.query.institutions);

  if(route.query.institutions){
    selectedInstitution.value = Number(route.query.institutions)
  }
  if(route.query.specialties){
    selectedSpecialty.value = Number(route.query.specialties)
  }

});

const handleSelectAll = () => {
  if (selectAll.value) { selectedStatuses.value = []; }
};

watch(selectAll, (checked) => {
  if (checked) { selectedStatuses.value = []; }
});

watch(selectedStatuses, (list) => {
  if (list.length > 0) {
    selectAll.value = false
  }
});


const filteredProjects = computed(() => {
  let result = props.projects;
  const term = searchQuery.value.toLowerCase().trim();
  if (term && searchField.value) {
    result = result.filter(p =>
      (p[searchField.value] || '').toLowerCase().includes(term)
    );
  }
  if (!selectAll.value && selectedStatuses.value.length) {
    result = result.filter(p => selectedStatuses.value.includes(p.status));
  }
  if (props.isAdminView) {
    if (selectedInstitution.value) {
      console.log('SEL',selectedInstitution.value);
      console.log(result);

      result = result.filter(p => p.institutionId === selectedInstitution.value);
    }
    if (selectedSpecialty.value) {
      result = result.filter(p => p.specialtyId === selectedSpecialty.value);
    }
    if (selectedType.value) {
      result = result.filter(p => p.typeId === selectedType.value);
    }
  }
  console.log('ROUTE',route);

  return result;
});


const emitFilters = () => {
  emit('update-filters', {
    search:        searchQuery.value,
    field:         searchField.value,
    statuses:      selectAll.value ? [] : selectedStatuses.value,
    institutionId: selectedInstitution.value,
    specialtyId:   selectedSpecialty.value,
    typeId:        selectedType.value,
  });
};

watch(
  [
    searchQuery,
    searchField,
    selectedStatuses,
    selectAll,
    selectedInstitution,
    selectedSpecialty,
    selectedType,
  ],
  emitFilters,
  { deep: true }
);

watch(
  filteredProjects,
  list => emit('update-filtered-projects', list),
  { immediate: true, deep: true }
);

watch(
  () => props.projects,
  () => emit('update-filtered-projects', filteredProjects.value),
  { deep: true }
);
</script>

<style scoped>
/* (los estilos son idénticos a la versión anterior) */
.filter-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
  /* overflow: scroll; */
}
.search-row,.status-filter-row{display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap}
.search-input-wrapper {
  position: relative;
  flex-grow: 1;
  max-width: 100%;

  @media (width >= 780px){
  min-width: 250px;
  }
}

.search-icon{position:absolute;top:50%;left:.75rem;transform:translateY(-50%);width:1.25rem;height:1.25rem;color:#9ca3af}
.search-input {
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 2.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}
.search-field-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;

  @media (width >= 280px) {
    flex-direction: row;
  }

}
.field-label,.filter-label{font-size:.875rem;font-weight:500;color:#4b5563;white-space:nowrap}
.field-select{padding:.75rem 1rem;border:1px solid #d1d5db;border-radius:.375rem;background:#fff}
.checkbox-group{display:flex;gap:1.5rem;flex-wrap:wrap}
.checkbox-container{display:flex;align-items:center;gap:.5rem}
.secondary-filter-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}
.filter-select-wrapper{display:flex;flex-direction:column;gap:.25rem}
</style>
