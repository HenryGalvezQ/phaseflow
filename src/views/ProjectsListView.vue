<template>
  <AppLayout>
    <template v-if="authStore.isAdmin">
        <RouterLink to="/"  class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
          stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver a la Gestión
        </RouterLink>
      <div class="project-page">
        <h1 class="page-title">Lista General de Proyectos</h1>
       <ManageProjectList :refreshSignal="refreshSignal" />
      </div>
    </template>

    <template v-if="authStore.isCollaborator">
        <RouterLink to="/" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver a la Gestión
        </RouterLink>
        <div class="project-page">
          <h1 class="page-title">Lista de Proyectos Asignados</h1>
          <AssignedProjectsList :refreshSignal="refreshSignal" />
        </div>
    </template>

    <template v-if="authStore.isContador">
      <RouterLink to="/" class="mb-4 flex items-center text-sm font-medium text-gray-700 hover:text-gray-900">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver a la Gestión
      </RouterLink>
      <div class="project-page">
        <h1 class="page-title">Lista de Proyectos Configurados</h1>
        <AccountantProjectsList
        />
      </div>
    </template>
  </AppLayout>
</template>

<script setup>
import AppLayout from '@/components/layout/AppLayout.vue'
import AccountantProjectsList from '@/components/accountant/AccountantProjectsList.vue'
import AssignedProjectsList from '@/components/project/AssignedProjectsList.vue'
import ManageProjectList from '@/components/project/ManageProjectsList.vue'
import { useAuthStore } from '@/store/auth'
import { ref } from 'vue'


const authStore = useAuthStore()

const refreshSignal = ref(0)

</script>
