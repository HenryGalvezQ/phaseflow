<!-- src/components/layout/SideBar.vue -->
<template>
  <aside :class="['sidebar', { 'sidebar--collapsed': isSidebarCollapsed }]">
    <div class="sidebar__wrapper">
      <!-- Header del sidebar -->
      <div class="sidebar__header">
        <div class="sidebar__header-content">
          <div class="sidebar__logo">
            <!-- <svg class="sidebar__logo-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg> -->
            <img src="/src/assets/images/logo_reducido.png" />
          </div>
          <div class="sidebar__info">
            <div class="sidebar__welcome-text">Bienvenido a</div>
            <div class="sidebar__app-name">SIGEPRO</div>
          </div>
        </div>
      </div>

      <!-- Navegación -->
      <nav class="navigation">
        <div class="nav-container">
          <!-- Inicio -->
          <router-link to="/" class="nav-link" :class="isActive('/') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span class="nav-text">Inicio</span>
          </router-link>

          <RouterLink v-if="authStore.isAdmin || authStore.isCollaborator || authStore.isContador" to="/projects" class="nav-link"
            :class="isActive('/projects') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span class="nav-text">Proyectos</span>
          </RouterLink>

          <RouterLink v-if="authStore.isAdmin" to="/projects-requests" class="nav-link"
            :class="isActive('/projects-requests') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M16 12H8m0 4h4m7 4H5a2 2 0 01-2-2V6a2 2 0 012-2h7l2 2h5a2 2 0 012 2v12a2 2 0 01-2 2z" />
            </svg>
            <span class="nav-text">Solicitudes</span>
          </RouterLink>

          <!-- 👇 Nuevo link para ver Usuarios -->
          <RouterLink v-if="authStore.isAdmin" to="/users" class="nav-link"
            :class="isActive('/users') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M17 20h5V4H2v16h5m10 0v-6a4 4 0 00-8 0v6m8 0H9" />
            </svg>
            <span class="nav-text">Usuarios</span>
          </RouterLink>

          <!-- Nuevo link para ver Tipos de Proyectos -->
          <RouterLink v-if="authStore.isAdmin" to="/project-types" class="nav-link"
            :class="isActive('/project-types') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 17v-6h13M9 11V5a2 2 0 012-2h8a2 2 0 012 2v6m-7 6h7a2 2 0 002-2v-6a2 2 0 00-2-2H9" />
            </svg>
            <span class="nav-text">Tipos de Proyectos</span>
          </RouterLink>

          <RouterLink
            v-if="authStore.isAdmin || authStore.isCollaborator || authStore.isContador"
            to="/activities"
            class="nav-link"
            :class="isActive('/activities') ? 'nav-link-active' : 'nav-link-inactive'">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <span class="nav-text">Actividades</span>
          </RouterLink>

          <RouterLink to="/projects-to-setup" class="nav-link nav-link-inactive" v-if="authStore.isContador">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span class="nav-text">Por Configurar</span>
          </RouterLink>

          <!-- Institutions -->
          <RouterLink
            v-if="authStore.isAdmin"
            to="/institutions"
            class="nav-link"
            :class="isActive('/institutions') ? 'nav-link-active' : 'nav-link-inactive'"
          >
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 7h18M3 12h18M3 17h18"
              />
            </svg>
            <span class="nav-text">Instituciones</span>
          </RouterLink>

          <!-- Specialties -->
          <RouterLink
            v-if="authStore.isAdmin"
            to="/specialties"
            class="nav-link"
            :class="isActive('/specialties') ? 'nav-link-active' : 'nav-link-inactive'"
          >
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span class="nav-text">Especialidades</span>
          </RouterLink>

          <!-- Task Status -->
          <RouterLink
            v-if="authStore.isAdmin"
            to="/task-status"
            class="nav-link"
            :class="isActive('/task-status') ? 'nav-link-active' : 'nav-link-inactive'"
          >
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <span class="nav-text">Estados de Tareas</span>
          </RouterLink>

          <!-- Task Priorities -->
          <RouterLink
            v-if="authStore.isAdmin"
            to="/task-priorities"
            class="nav-link"
            :class="isActive('/task-priorities') ? 'nav-link-active' : 'nav-link-inactive'"
          >
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5h12M9 12h12M9 19h12M5 5h.01M5 12h.01M5 19h.01"
              />
            </svg>
            <span class="nav-text">Tipos de Prioridades</span>
          </RouterLink>

        </div>
      </nav>

      <div class="sidebar-rail" @click="toggleSidebar"></div>
    </div>
  </aside>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { computed, ref } from 'vue'
import { useAuthStore } from '@/store/auth'
import { useMediaQuery } from '@vueuse/core'

const isMobile = useMediaQuery('(max-width: 768px)')
const manualCollapse = ref(false)

const route = useRoute()

// const isSidebarCollapsed = ref(false)

const isSidebarCollapsed = computed(() => {
  return isMobile.value || manualCollapse.value
})

const toggleSidebar = () => {
   if (!isMobile.value) {
    manualCollapse.value = !manualCollapse.value
  }
}

const authStore = useAuthStore()

// Verificar si una ruta está activa
const isActive = (path) => {
  return route.path === path
}
</script>

<style scoped>
/* Sidebar principal */
.sidebar {
  --sidebar-collapsed-width: 80px;
  /* width: 16rem; */
  background-color: #e5e7eb;
  height: 100vh;
  position: sticky;
  top: 0px;
}

@media (max-width: 768px) {
  .sidebar {
    width: var(--sidebar-collapsed-width);
  }
}

.sidebar--collapsed {
  width: var(--sidebar-collapsed-width);
}

.sidebar--collapsed .sidebar__header {
  width: var(--sidebar-collapsed-width);
}

.sidebar--collapsed .sidebar__info {
  display: none;
}

.sidebar--collapsed .navigation {
  width: var(--sidebar-collapsed-width);
}

.sidebar--collapsed .nav-container {
  padding: 0;
}

.sidebar--collapsed .nav-text {
  display: none;
}

.sidebar--collapsed .nav-icon {
  width: 80px;
}

.sidebar--collapsed .navigation .nav-link {

  & span {
    display: none;
  }

}

.sidebar__wrapper {
  height: 100%;
  position: relative;
}

.sidebar-rail {
  cursor: pointer;
  position: absolute;
  right: -1px;
  top: 0px;
  height: 100%;
  width: 5px;
  background-color: rgb(177, 177, 177)
}

.sidebar-rail:hover {
  background-color: rgb(100, 100, 100);
}

/* Header del sidebar */
.sidebar__header {
  padding: 1.5rem;
  /* p-6 = 24px */
  border-bottom: 1px solid #d1d5db;
  /* border-gray-300 */
}

.sidebar__header-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  /* space-x-3 = 12px */
}

.sidebar__logo {
  width: 2.5rem;
  /* w-10 = 40px */
  height: 2.5rem;
  /* h-10 = 40px */
  border-radius: 0.25rem;
  /* rounded */
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar__logo-icon {
  width: 1.5rem;
  /* w-6 = 24px */
  height: 1.5rem;
  /* h-6 = 24px */
  color: #ffffff;
  /* text-white */
}

.sidebar__welcome-text {
  font-size: 0.875rem;
  /* text-sm */
  color: #4b5563;
  /* text-gray-600 */
}

.sidebar__app-name {
  font-size: 1.125rem;
  /* text-lg */
  font-weight: bold;
  /* font-bold */
  color: #1f2937;
  /* text-gray-800 */
}

/* Navegación */
.navigation {
  @apply py-4;
}

.nav-container {
  @apply space-y-1 px-4;
}

.nav-link {
  @apply flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors;
}

.nav-link-active {
  @apply bg-white text-gray-800 shadow-sm;
}

.nav-link-inactive {
  @apply text-gray-700 hover:bg-gray-300;
}

.nav-icon {
  @apply w-5 h-5;
}

.nav-text {
  @apply font-medium;
}
</style>
