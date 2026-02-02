<template>
  <AppLayout>
    <!-- Botón para volver -->
    <button @click="goToHome" class="back-button">
      <svg xmlns="http://www.w3.org/2000/svg" class="back-icon" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Volver a la Gestión
    </button>

    <div class="container">
      <h1 class="title">Pistas de Auditoría</h1>
      <p class="subtitle">Monitoreo de accesos, modificaciones y actividades del sistema</p>

      <!-- Pestañas de navegación -->
      <div class="tabs-border">
        <nav class="tabs-nav">
          <!-- Pestaña: Mis Inicios de Sesión -->
          <button
            v-if="authStore.isAdmin || authStore.isContador || authStore.isCollaborator"
            @click="activeTab = 'my-logins'"
            :class="['tab-button', { 'tab-active': activeTab === 'my-logins' }]">
            Mis Inicios de Sesión
          </button>

          <!-- Pestaña: Todos los Inicios de Sesión (solo ADMIN) -->
          <button
            v-if="authStore.isAdmin"
            @click="activeTab = 'all-logins'"
            :class="['tab-button', { 'tab-active': activeTab === 'all-logins' }]">
            Todos los Inicios de Sesión
          </button>

          <!-- Pestaña: Registro de Actividades (solo ADMIN) -->
          <button
            v-if="authStore.isAdmin"
            @click="activeTab = 'audit-logs'"
            :class="['tab-button', { 'tab-active': activeTab === 'audit-logs' }]">
            Registro de Actividades
          </button>
        </nav>
      </div>

      <!-- Contenido según la pestaña activa -->
      <div class="content-card">
        <MyLoginRecordsTable v-if="activeTab === 'my-logins'" />
        <AllLoginRecordsTable v-if="activeTab === 'all-logins' && authStore.isAdmin" />
        <AuditLogsTable v-if="activeTab === 'audit-logs' && authStore.isAdmin" />
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/auth';
import AppLayout from '@/components/layout/AppLayout.vue';
import MyLoginRecordsTable from '@/components/audit/MyLoginRecordsTable.vue';
import AllLoginRecordsTable from '@/components/audit/AllLoginRecordsTable.vue';
import AuditLogsTable from '@/components/audit/AuditLogsTable.vue';

const router = useRouter();
const authStore = useAuthStore();

const activeTab = ref('my-logins');

const goToHome = () => {
  router.push({ name: 'home' });
};
</script>

<style scoped>
/* Botón de volver */
.back-button {
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  transition: color 0.2s;
}

.back-button:hover {
  color: #111827;
}

.back-icon {
  height: 1.25rem;
  width: 1.25rem;
  margin-right: 0.5rem;
}

/* Contenedor principal */
.container {
  max-width: 80rem;
  margin: 0 auto;
}

/* Título y subtítulo */
.title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1.5rem;
}

.subtitle {
  color: #4b5563;
  margin-bottom: 2rem;
}

/* Pestañas */
.tabs-border {
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 1.5rem;
}

.tabs-nav {
  margin-bottom: -1px;
  display: flex;
  gap: 5px;
  flex-direction: column;

  @media (width >= 480px){
    flex-direction: row;
    gap: 2rem;
  }
}

.tab-button {
  white-space: nowrap;
  padding: 1rem 0.25rem;
  border-bottom: 2px solid transparent;
  font-weight: 500;
  font-size: 0.875rem;
  color: #6b7280;
  transition: all 0.2s;
}

.tab-button:hover {
  color: #374151;
  border-bottom-color: #d1d5db;
}

.tab-active {
  border-bottom-color: #6366f1;
  color: #4f46e5;
}

/* Tarjeta de contenido */
.content-card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}
</style>
