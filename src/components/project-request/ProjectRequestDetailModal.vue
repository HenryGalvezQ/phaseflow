<!-- src/components/project-request/ProjectRequestDetailModal.vue -->
<template>
  <!-- Overlay con fondo semitransparente -->
  <div v-if="visible" class="modal-overlay">
    <!-- Modal principal -->
    <div class="modal-container">
      <!-- Contenedor principal -->
      <div class="content-wrapper">
        <!-- Sección de detalles -->
        <div class="details-section">
          <!-- Título del modal -->
          <div class="details-header">
            <h3 class="details-title">Detalles de la Solicitud</h3>
            <button @click="closeModal" class="close-button">
              <svg class="close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Información del cliente -->
          <div class="client-info">
            <h4 class="section-title">Información del Cliente</h4>
            <div class="info-grid">
              <div class="info-item">
                <label class="info-label">Nombre Completo:</label>
                <p class="info-value">{{ `${solicitud.user.firstName} ${solicitud.user.lastName}` }}</p>
              </div>
              <div class="info-item">
                <label class="info-label">Fecha de Creación:</label>
                <p class="info-value">{{ formatFecha(solicitud.createdAt) }}</p>
              </div>
              <div class="info-item">
                <label class="info-label">Estado:</label>
                <span :class="['status-badge', getStatusClass(solicitud.status)]">
                  {{ getStatusLabel(solicitud.status) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Detalles de la propuesta -->
          <div class="proposal-details">
            <h4 class="section-title">Detalles de la Propuesta</h4>
            <div class="proposal-content">
              <div class="detail-item">
                <label class="detail-label">Nombre de la Propuesta:</label>
                <p class="detail-value">{{ solicitud.title }}</p>
              </div>
              
              <div class="detail-item">
                <label class="detail-label">Tema Propuesto:</label>
                <p class="detail-value">{{ solicitud.proposedTopic }}</p>
              </div>
              
              <div class="detail-item description-item">
                <label class="detail-label">Descripción de la Propuesta:</label>
                <div class="description-content">
                  <p class="detail-value description-text">{{ solicitud.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sección derecha - Logo y acciones -->
        <div class="actions-section">
          <!-- Logo -->
          <div class="logo-container">
            <img src="/src/assets/images/logo-sigepro.png" alt="Logo SIGEPRO" class="logo-image">
          </div>
          <!-- Texto Innovaciencia Perú -->
          <h2 class="company-name">Innovaciencia Perú</h2>

          <!-- Botones de acción -->
          <div class="action-buttons">
            <h4 class="actions-title">Acciones Disponibles</h4>
            
            <!-- Botón WhatsApp -->
            <button
              @click="handleWhatsAppContact"
              class="action-button whatsapp-button"
              title="Contactar por WhatsApp"
            >
              <svg class="button-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.515z"/>
              </svg>
              Contactar por WhatsApp
            </button>

            <!-- Botón Crear Proyecto -->
            <button
              @click="handleCreateProject"
              :disabled="solicitud.status === 'APROBADO' || !(solicitud.status === 'REVISANDO' && !solicitud.createdProjectId)"
              class="action-button create-button"
              title="Crear Proyecto"
            >
              <svg class="button-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
              Crear Proyecto
            </button>

            <!-- Botón Configurar -->
            <button
              @click="handleConfiguration"
              :disabled="solicitud.status === 'APROBADO' || !solicitud.createdProjectId"
              class="action-button config-button"
              title="Configurar"
            >
              <svg class="button-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z"/>
              </svg>
              Configurar
            </button>

            <!-- Botón Rechazar -->
            <button
              @click="handleReject"
              :disabled="solicitud.status === 'APROBADO' || solicitud.status === 'RECHAZADO' || solicitud.createdProjectId"
              class="action-button reject-button"
              title="Rechazar"
            >
              <svg class="button-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z"/>
              </svg>
              Rechazar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  solicitud: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'whatsapp-contact', 'create-project', 'configure', 'reject'])

const closeModal = () => {
  emit('close')
}

const formatFecha = (fechaISO) => {
  const fecha = new Date(fechaISO)
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(fecha)
}

const getStatusLabel = (status) => {
  const statusMap = {
    'PENDIENTE': 'Pendiente',
    'REVISANDO': 'En Revisión',
    'APROBADO': 'Aprobado',
    'RECHAZADO': 'Rechazado'
  }
  return statusMap[status] || status
}

const getStatusClass = (status) => {
  const statusClasses = {
    'PENDIENTE': 'status-pending',
    'REVISANDO': 'status-reviewing',
    'APROBADO': 'status-approved',
    'RECHAZADO': 'status-rejected'
  }
  return statusClasses[status] || ''
}

const handleWhatsAppContact = () => {
  emit('whatsapp-contact', props.solicitud)
}

const handleCreateProject = () => {
  emit('create-project', props.solicitud)
}

const handleConfiguration = () => {
  emit('configure', props.solicitud)
}

const handleReject = () => {
  emit('reject', props.solicitud)
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 16px;
}

.modal-container {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  border-radius: 8px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  width: 100%;
  max-width: 1200px;
  padding: 24px;
  max-height: 90vh;
  overflow-y: auto;
}

.content-wrapper {
  display: flex;
  gap: 24px;
  min-height: 600px;
}

.details-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.details-title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.close-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.close-button:hover {
  background-color: rgba(239, 68, 68, 0.1);
}

.close-icon {
  width: 24px;
  height: 24px;
  color: #6b7280;
}

.close-button:hover .close-icon {
  color: #ef4444;
}

.client-info, .proposal-details {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16px;
  border-bottom: 2px solid #e5e7eb;
  padding-bottom: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.info-value {
  font-size: 16px;
  color: #1f2937;
  margin: 0;
}

.proposal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.detail-value {
  font-size: 16px;
  color: #1f2937;
  margin: 0;
}

.description-item {
  flex: 1;
}

.description-content {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
  min-height: 120px;
}

.description-text {
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

/* Status badges */
.status-badge {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 20px;
  display: inline-block;
  width: fit-content;
}

.status-badge.status-pending {
  background-color: #fef3c7;
  color: #d97706;
}

.status-badge.status-reviewing {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.status-badge.status-approved {
  background-color: #d1fae5;
  color: #059669;
}

.status-badge.status-rejected {
  background-color: #fee2e2;
  color: #dc2626;
}

.actions-section {
  flex: 0 0 350px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px;
}

.logo-container {
  margin-bottom: 20px;
}

.logo-image {
  height: 8rem;
  width: auto;
}

.company-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
  margin-bottom: 32px;
}

.action-buttons {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.actions-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16px;
  text-align: center;
}

.action-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 48px;
  font-size: 14px;
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.button-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.whatsapp-button {
  background-color: #25d366;
  color: white;
}

.whatsapp-button:hover:not(:disabled) {
  background-color: #1da851;
}

.create-button {
  background-color: #10b981;
  color: white;
}

.create-button:hover:not(:disabled) {
  background-color: #059669;
}

.config-button {
  background-color: #6366f1;
  color: white;
}

.config-button:hover:not(:disabled) {
  background-color: #4f46e5;
}

.reject-button {
  background-color: #ef4444;
  color: white;
}

.reject-button:hover:not(:disabled) {
  background-color: #dc2626;
}

/* Responsive */
@media (max-width: 768px) {
  .content-wrapper {
    flex-direction: column;
    gap: 16px;
  }

  .actions-section {
    flex: none;
    padding: 16px;
  }

  .logo-image {
    height: 6rem;
  }

  .company-name {
    font-size: 16px;
    margin-bottom: 24px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    gap: 8px;
  }

  .action-button {
    min-height: 44px;
    font-size: 13px;
  }
}
</style>