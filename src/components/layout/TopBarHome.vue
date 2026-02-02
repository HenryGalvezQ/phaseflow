<!-- src/components/layout/TopBarHome.vue -->
<template>
  <header class="header">
    <div class="container">
      <!-- Navegación izquierda -->
      <nav class="nav">
        <a href="#" class="nav-title"> Sistema de Gestión de Proyectos de Investigación </a>
      </nav>

      <!-- Usuario y acciones -->
      <div class="user-section">
        <!-- Información del usuario autenticado -->
        <span v-if="userInfo" class="user-info">
          {{ userInfo }}
        </span>
        <span v-else class="user-info"> Hola, Invitado </span>

        <button @click="handleShowProfile" class="profile-button">
          <svg class="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>Mi perfil</span>
        </button>

        <button @click="logout" class="logout-button">
          <svg class="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  </header>

  <UserProfileModal
    v-if="showUserInfoModal"
    :client-id="authStore.clientId"
    :user-id="authStore.user.id"
    @close-modal="handleCloseModal"
  />
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useAuthStore } from "@/store/auth";
import { useUiStore } from "@/store/ui";
import UserProfileModal from "../user/UserProfileModal.vue";

const showUserInfoModal = ref(false);

const handleShowProfile = () => {
  showUserInfoModal.value = true;
};

const handleCloseModal = () => {
  showUserInfoModal.value = false;
};

const authStore = useAuthStore();
console.log("URGNET", authStore.clientId);

const uiStore = useUiStore();
// Mostrar información del usuario si está autenticado
const userInfo = computed(() => {
  if (authStore.isAuth && authStore.user?.id) {
    return `Hola, ${authStore.user.username}`;
  }
  return null;
});

const logout = () => {
  if (confirm("¿Estás seguro de que deseas cerrar sesión?")) {
    authStore.logout();
  }
};

watch(
  () => authStore.user,
  (nuevoUser) => {
    console.log("🟢 Usuario actualizado:", nuevoUser.role);
  },
  { deep: true, immediate: true }
);
</script>

<style scoped>
/* Header principal */
.header {
  background-color: #6b7280;

  color: #ffffff;

  padding-left: 2.5rem;
  padding-right: 2.5rem;

  padding-top: 0.75rem;
  padding-bottom: 0.75rem;

  position: sticky;
  top: 0;

  z-index: 50;
}

/* Container principal */
.container {
  display: flex;
  flex-direction: column;
  row-gap: 18px;

  @media (width >= 780px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

/* Navegación */
.nav {
  @apply flex items-center space-x-8;
}

/* Título del sistema */
.nav-title {
  @apply text-white hover:text-gray-200 transition-colors font-medium;
}

/* Sección de usuario */
.user-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;

  @media (width >= 780px){
    flex-direction: row;
  }
}

/* Información del usuario */
.user-info {
  @apply text-white;
}

/* Botón de perfil */
.profile-button {
  @apply bg-white text-gray-800 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center space-x-2;
}

/* Botón de logout */
.logout-button {
  @apply bg-gray-800 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-900 transition-colors flex items-center space-x-2;
}

/* Iconos de botones */
.button-icon {
  @apply w-4 h-4;
}
</style>
