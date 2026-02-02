<template>
  <AppLayout>
    <template #topbar>
      <TopBarHome />
    </template>

    <button @click="goToHome" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
        stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
      </svg>
      Volver a la Gestión
    </button>

    <div class="container">
       <ProjectRequestTable/>
    </div>
  </AppLayout>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router'; // 1. IMPORTAR useRouter
import { useAuthStore } from '@/store/auth';
import AppLayout from '@/components/layout/AppLayout.vue';
import TopBarHome from '@/components/layout/TopBarHome.vue';
import ProjectRequestTable from '@/components/project-request/ProjectRequestTable.vue';

const authStore = useAuthStore();
const router = useRouter(); // 2. CREAR INSTANCIA DEL ROUTER

onMounted(() => {
  authStore.initializeAuth();
});

// 3. CREAR FUNCIÓN PARA NAVEGAR
const goToHome = () => {
  router.push({ name: 'home' });
};
</script>