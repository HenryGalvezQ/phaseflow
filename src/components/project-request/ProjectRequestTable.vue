<!-- src/components/project-request/ProjectRequestTable.vue -->
<template>
  <div class="container">
    <div class="header">
      <h1 class="title">Solicitudes de proyectos</h1>
    </div>

    <ProjectRequestFilterBar
      :project-requests="solicitudes"
      @update-filtered-requests="handleUpdateFilteredRequests"
    />

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p class="loading-text">Cargando solicitudes...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <p class="error-text">⚠️ {{ error }}</p>
    </div>

    <div v-else class="table-container">
      <table class="table">
        <thead class="table-header">
          <tr>
             <th class="th">Cliente</th>
            <th class="th">Tema propuesto</th>
            <th class="th">Nombre de la propuesta</th>
            <th class="th">Descripción de la propuesta</th>
            <th class="th">Created At</th>
            <th class="th">Estado</th>
            <th class="th">Acciones</th>
          </tr>
        </thead>
        <tbody class="table-body">
          <tr v-if="filteredSolicitudes.length === 0">
            <td class="td-empty" colspan="7">
              No hay Solicitudes Disponibles
            </td>
          </tr>

          <tr v-for="solicitud in filteredSolicitudes" :key="solicitud.id" class="table-row">
            <td class="td">
              <div class="client-cell">
                {{ `${solicitud.user.firstName} ${solicitud.user.lastName}` }}
                <!-- Indicador de solicitud nueva -->
                <span v-if="!solicitud.seen" class="new-indicator" title="Nueva solicitud"></span>
              </div>
            </td>
            <td class="td">{{ solicitud.proposedTopic }}</td>
            <td class="td">{{ solicitud.title }}</td>
            <td class="td description">{{ solicitud.description }}</td>
            <td class="td">{{ formatFecha(solicitud.createdAt) }}</td>
            <td class="td">
               <span :class="['status-badge', getStatusClass(solicitud.status)]">
                {{ getStatusLabel(solicitud.status) }}
              </span>
            </td>
            <td class="td">
              <div class="actions">
                <button
                  @click="verDetallesSolicitud(solicitud)"
                  class="action-btn view"
                  title="Ver detalles"
                >
                </button>

                <button
                  @click="contactarWhatsApp(solicitud)"
                  class="action-btn whatsapp"
                  title="Contactar por WhatsApp"
                ></button>

                <button
                  @click="aprobarSolicitud(solicitud)"
                  :disabled="solicitud.status === 'APROBADO' || !(solicitud.status === 'REVISANDO' && !solicitud.createdProjectId)"
                  class="action-btn approve"
                  title="Crear Proyecto"
                ></button>

                <button
                   @click="abrirConfiguracion(solicitud)"
                  :disabled="solicitud.status === 'APROBADO' || !solicitud.createdProjectId"
                  class="action-btn config"
                  title="Configurar"
                ></button>

                <button
                   @click="rechazarSolicitud(solicitud)"
                  :disabled="solicitud.status === 'APROBADO' || solicitud.status === 'RECHAZADO' || solicitud.createdProjectId"
                  class="action-btn reject"
                  title="Rechazar"
                ></button>
              </div>
            </td>
          </tr>
         </tbody>
      </table>
    </div>

    <ProjectRequestDetailModal
      :visible="showDetailModal"
      :solicitud="selectedSolicitud"
      @close="closeDetailModal"
      @whatsapp-contact="handleWhatsAppFromModal"
      @create-project="handleCreateProjectFromModal"
      @configure="handleConfigureFromModal"
      @reject="handleRejectFromModal"
    />

    <CreateProjectForm v-if="showCreateProjectForm" :visible="showCreateProjectForm"
      @close="closeCreateProjectForm" :clientId="currentProjectRequestId"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useAuthStore } from '@/store/auth';
import { getAllProjectRequests, changeRequestStatus, updateProjectRequestWithProjectId, markRequestAsSeen } from '@/services/projectRequestService'; // Se quita una importación no usada
import { getClientById, getAllClients } from '@/services/clientService'; // Se añade getAllClients
import CreateProjectForm from '@/components/project/CreateProjectForm.vue';
import ProjectRequestFilterBar from './ProjectRequestFilterBar.vue';
import ProjectRequestDetailModal from './ProjectRequestDetailModal.vue';
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore();
const solicitudes = ref([]);
const filteredSolicitudes = ref([]);
const loading = ref(true);
const error = ref(null);

const showCreateProjectForm = ref(false);
const currentProjectRequestId = ref(null);
const showDetailModal = ref(false);
const selectedSolicitud = ref(null);


const handleUpdateFilteredRequests = (list) => {
  filteredSolicitudes.value = list;
};

const verDetallesSolicitud = async (solicitud) => {
  selectedSolicitud.value = solicitud;
  showDetailModal.value = true;

  // Marcar como vista si no lo está
  if (!solicitud.seen) {
    try {
      await markRequestAsSeen(solicitud.id);
      // Actualizar el estado local
      solicitud.seen = true;
    } catch (error) {
      console.error('Error al marcar solicitud como vista:', error);
    }
  }
};

const closeDetailModal = () => {
  showDetailModal.value = false;
  selectedSolicitud.value = null;
};
const handleWhatsAppFromModal = (solicitud) => {
  closeDetailModal();
  contactarWhatsApp(solicitud);
};

const handleCreateProjectFromModal = (solicitud) => {
  closeDetailModal();
  aprobarSolicitud(solicitud);
};
const handleConfigureFromModal = (solicitud) => {
  closeDetailModal();
  abrirConfiguracion(solicitud);
};

const handleRejectFromModal = (solicitud) => {
  closeDetailModal();
  rechazarSolicitud(solicitud);
};
const getStatusLabel = (status) => {
  const statusMap = {
    'PENDIENTE': 'Pendiente',
    'REVISANDO': 'En Revisión',
    'APROBADO': 'Aprobado',
    'RECHAZADO': 'Rechazado'
  };
  return statusMap[status] || status;
};

const getStatusClass = (status) => {
  const statusClasses = {
    'PENDIENTE': 'status-pending',
    'REVISANDO': 'status-reviewing',
    'APROBADO': 'status-approved',
    'RECHAZADO': 'status-rejected'
  };
  return statusClasses[status] || '';
};

// --- INICIO DE LA MODIFICACIÓN: Lógica de carga optimizada ---
const fetchRequests = async () => {
  if (authStore.user?.role !== 'ROLE_ADMIN') return;

  loading.value = true;
  error.value = null;
  try {
    // 1. Ejecutamos ambas peticiones en paralelo para máxima eficiencia.
    const [requestsData, clientsData] = await Promise.all([
      getAllProjectRequests(),
      getAllClients()
    ]);

    // 2. Creamos un Mapa de clientes para una búsqueda instantánea (mucho más rápido que buscar en un array).
    // La clave es el ID del cliente (clientId), y el valor es el objeto de usuario completo.
    const clientUserMap = new Map(clientsData.map(client => [client.id, client.user]));

    // 3. Combinamos los datos.
    const enrichedData = requestsData.map(request => ({
      ...request,
      // Asignamos el usuario correspondiente usando el Mapa.
      user: clientUserMap.get(request.clientId) || { firstName: 'Cliente', lastName: 'Desconocido' }
    }));

    // 4. Ordenamos los datos enriquecidos por fecha de creación.
    const orderedData = enrichedData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    solicitudes.value = orderedData;
    console.log("Datos cargados y combinados eficientemente:", orderedData);

  } catch (err) {
    console.error('No se pudieron obtener las solicitudes', err);
    error.value = err.message || 'Ocurrió un error al cargar las solicitudes.';
  } finally {
    loading.value = false;
  }
};
// --- FIN DE LA MODIFICACIÓN ---

const formatFecha = (fechaISO) => {
  const fecha = new Date(fechaISO);
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(fecha)
};

const aprobarSolicitud = (solicitud) => {
  router.push({
    name: 'project-setup',
    params: {
      solicitudId: solicitud.id,
      clientId: solicitud.clientId
    }
  });
}

const closeCreateProjectForm = async (result) => {
  showCreateProjectForm.value = false;
  if (result && result.created && result.projectId && currentProjectRequestId.value !== null) {
    try {
      const solicitud = solicitudes.value.find(
        (s) => s.clientId === currentProjectRequestId.value
      );
      if (solicitud) {
        await updateProjectRequestWithProjectId(solicitud, result.projectId);
        console.log('Projecto vinculado a solicitud correctamente');
        await fetchRequests();
      }
    } catch (error) {
      console.error('Error al actualizar solicitud con el projectId:', error);
      alert('No se pudo asociar el proyecto a la solicitud.');
    }
  }
  currentProjectRequestId.value = null;
};

const rechazarSolicitud = async (solicitud) => {
  try {

    if (!solicitud.seen) {
      await markRequestAsSeen(solicitud.id);
      solicitud.seen = true;
    }

    const confirmado = window.confirm(`¿Estás seguro de que deseas rechazar la solicitud "${solicitud.title}"?`)
    if (!confirmado) return

    await changeRequestStatus(solicitud.id, 'RECHAZADO')
    await fetchRequests()
    alert('Solicitud rechazada correctamente.')
  } catch (error) {
    console.error('Error al rechazar la solicitud:', error)
    alert('Ocurrió un error al rechazar la solicitud.')
  }
}

const contactarWhatsApp = async (solicitud) => {
  try {

    if (!solicitud.seen) {
      await markRequestAsSeen(solicitud.id);
      solicitud.seen = true;
    }

    if (solicitud.status === 'PENDIENTE') {
      await changeRequestStatus(solicitud.id, 'REVISANDO');
    }

    const cliente = await getClientById(solicitud.clientId);
    const telefono = cliente.phone;
    if (!telefono) {
      alert('El cliente no tiene número de teléfono registrado.');
      return;
    }

    const mensaje = encodeURIComponent(`Hola, estamos revisando tu solicitud de proyecto: "${solicitud.title}". Nos comunicaremos contigo pronto.`);
    const url = `https://wa.me/51${telefono}?text=${mensaje}`;
    window.open(url, '_blank');
    await fetchRequests();
  } catch (error) {
    console.error('Error al contactar por WhatsApp:', error);
    alert('Ocurrió un error al intentar contactar al cliente.');
  }
};

const abrirConfiguracion = (solicitud) => {
  router.push({
    name: 'project-setup',
    params: {
      solicitudId: solicitud.id,
      clientId: solicitud.clientId
    },
    query: {
      resume: 'true'
    }
  })
};

watch(
  () => authStore.user,
  (newUser) => {
    if (newUser && newUser.role === 'ROLE_ADMIN') {
      fetchRequests();
    } else {
      solicitudes.value = [];
      filteredSolicitudes.value = [];
    }
  },
  {
    immediate: true,
    deep: true
  }
);
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 4rem 1rem;
  min-height: 200px;
  text-align: center;
  color: #4b5563; /* gray-600 */
}

.spinner {
  width: 3rem; /* 48px */
  height: 3rem; /* 48px */
  border-radius: 50%;
  border: 4px solid #e5e7eb; /* gray-200 */
  border-top-color: #3b82f6; /* blue-500 */
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 1rem;
  font-size: 1.125rem; /* text-lg */
  font-weight: 500; /* medium */
}

.error-container {
  padding: 2rem 1rem;
  text-align: center;
  background-color: #fef2f2; /* red-50 */
  color: #b91c1c; /* red-700 */
  border: 1px solid #fecaca; /* red-300 */
  border-radius: 0.5rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Container principal */
.container {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

/* Header */
.header {
  margin-bottom: 24px;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 16px;
}

/* Filtros */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  margin-bottom: 24px;
}

.search-container {
  position: relative;
  flex: 1;
  min-width: 256px;
}

.search-input {
  width: 100%;
  padding: 8px 16px 8px 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: #9ca3af;
  pointer-events: none;
}

.filter-buttons {
  display: flex;
  gap: 8px;
}

.filter-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #e5e7eb;
  color: #374151;
}

.filter-btn:hover {
  background-color: #d1d5db;
}

.filter-btn.active {
  background-color: #3b82f6;
  color: white;
}

/* Tabla */
.table-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
  width: 100%;

  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.table-header {
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.th {
  padding: 12px 24px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.table-body {
  background-color: white;
}

.table-row {
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.table-row:hover {
  background-color: #f9fafb;
}

.td {
  padding: 16px 24px;
  font-size: 14px;
  color: #1f2937;
}

.td-empty {
  width: 100%;
  text-align: center;
  padding: 16px 24px;
}

.description {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Status badges */
.status-badge {
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 20px;
}

.status-badge.pending {
  background-color: #fef3c7;
  color: #d97706;
}

.status-badge.reviewing {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.status-badge.approved {
  background-color: #d1fae5;
  color: #059669;
}

.status-badge.rejected {
  background-color: #fee2e2;
  color: #dc2626;
}

/* Actions */
.actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 36px;
  height: 36px;
  min-width: 36px;
  min-height: 36px;
  max-width: 36px;
  max-height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn:disabled:hover {
  transform: none;
}

.action-btn:hover:not(:disabled) {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Iconos usando pseudo-elementos */
.action-btn::before {
  content: '';
  width: 20px;
  height: 20px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  filter: brightness(0) invert(1); /* Hace los iconos blancos */
}

/* Ver/Visualizar */
.action-btn.view {
  background-color: #3b82f6;
  color: white;
}

.action-btn.view:hover:not(:disabled) {
  background-color: #2563eb;
}

.action-btn.view::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z'/%3E%3C/svg%3E");
}

/* WhatsApp */
.action-btn.whatsapp {
  background-color: #25d366;
  color: white;
}

.action-btn.whatsapp:hover:not(:disabled) {
  background-color: #1da851;
}

.action-btn.whatsapp::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.515z'/%3E%3C/svg%3E");
}

/* Aprobar */
.action-btn.approve {
  background-color: #10b981;
  color: white;
}

.action-btn.approve:hover:not(:disabled) {
  background-color: #059669;
}

.action-btn.approve::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'/%3E%3C/svg%3E");
}

/* Configurar */
.action-btn.config {
  background-color: #6366f1;
  color: white;
}

.action-btn.config:hover:not(:disabled) {
  background-color: #4f46e5;
}

.action-btn.config::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z'/%3E%3C/svg%3E");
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

.td:nth-child(1) { /* Cliente */
  min-width: 120px;
  max-width: 150px;
}

.td:nth-child(2) { /* Tema propuesto */
  min-width: 120px;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.td:nth-child(3) { /* Nombre propuesta */
  min-width: 130px;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.td:nth-child(5) { /* Created At */
  min-width: 100px;
  max-width: 110px;
}

.td:nth-child(6) { /* Estado */
  min-width: 100px;
  max-width: 120px;
}

.td:nth-child(7) { /* Acciones */
  min-width: 250px;
  width: 250px;
}

.th:nth-child(1) { min-width: 120px; max-width: 150px; }
.th:nth-child(2) { min-width: 120px; max-width: 140px; }
.th:nth-child(3) { min-width: 130px; max-width: 160px; }
.th:nth-child(4) { min-width: 150px; }
.th:nth-child(5) { min-width: 100px; max-width: 110px; }
.th:nth-child(6) { min-width: 100px; max-width: 120px; }
.th:nth-child(7) { min-width: 250px; width: 250px; }
/* Responsive */
@media (max-width: 768px) {
  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .search-container {
    min-width: auto;
  }

  .filter-buttons {
    justify-content: center;
  }

  .table-container {
    overflow-x: auto;
  }

  .table {
    min-width: 800px;
  }

  .actions {
    justify-content: center;
    flex-wrap: wrap;
  }

  .action-btn {
    width: 32px;
    height: 32px;
  }

  .action-btn::before {
    width: 16px;
    height: 16px;
  }
}

.client-cell {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.new-indicator {
  display: inline-block;
  width: 8px;
  height: 8px;
  background-color: #FF6E6E;
  border-radius: 50%;
  flex-shrink: 0;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
