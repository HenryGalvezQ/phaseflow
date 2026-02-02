<!-- src/components/admin/CollaboratorOverviewSection.vue -->
<template>
  <div class="gestion-container">
    <h2 class="titulo">Gestión de Proyectos Asignados</h2>
    <div class="cards-container">
     <button @click="navigateToProjects" :disabled="isLoading" >
       <div class="card card-blue" @click="gestionarProyectosAsignados">
        <div class="card-body">
          <p>Gestionar proyectos asignados</p>
          <span class="arrow">→</span>
        </div>

        <NotificationBadge
          class="notification-badge-wrapper"
          :count="projectsToReviewAmount"
        />
      </div>
     </button>
    </div>

    <NewRequestsNotificationModal
      :visible="isModalOpen && !isLoading"
      :request-count="projectsToReviewAmount"
      @close="closeModal"
    />
  </div>
</template>

<script setup>
import { getAssignedProjects } from '@/services/projectService';
import { getTasksByProject } from '@/services/taskService';
import { useAuthStore } from '@/store/auth';
import { useProjectStore } from '@/store/project';
import { storeToRefs } from 'pinia';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import NewRequestsNotificationModal from '../admin/NewRequestsNotificationModal.vue';
import NotificationBadge from '../ui/NotificationBadge.vue';
const authStore = useAuthStore()

const projectStore = useProjectStore()
const {projects, projectsToReviewAmount, isLoading} = storeToRefs(projectStore)
const {setProjects, setProjectsToReviewAmount} = projectStore
const isModalOpen = ref(true)
const emit = defineEmits(['show-assigned-list']);
const router = useRouter()

const closeModal = () => {
  isModalOpen.value  = false
}

const gestionarProyectosAsignados = () => {

  if(!isLoading.value){
    // Emitir el evento hacia el componente padre (HomeView)
    emit('show-assigned-list');
  }
}

const navigateToProjects = () => {router.push('/projects')}

async function fetchAssignedProjects() {
  try {
    isLoading.value = true
    const userId = authStore.user?.id;
    if (!userId) {
      throw new Error("User not authenticated");
    }
    // Solo se llama al servicio que el colaborador tiene permitido
    const projectsData = await getAssignedProjects(userId);
    //FETCH TASK BY PROJECT
    const ownTasks = await (await Promise.all(projectsData.map(pr => getTasksByProject(pr.id)))).flat()
    // const ownTas ks = await getMyOwnTasks()
    console.log("OWN TASKS", ownTasks);

    const taskGroupedByProject = Object.groupBy(ownTasks, (task)  => task.projectId)

    const numPendingTasksByProject = Object.fromEntries(
      Object.entries(taskGroupedByProject)
        .map((([key,value]) => {
          const assignedOrRejectedTasks = value.filter(task => task.status.id == 1 || task.status.id == 5)
          const amountAssignedOrRejectedTasks = assignedOrRejectedTasks.length

          return [key, amountAssignedOrRejectedTasks]
        }))
        //Filtra los que tienen mas de una notificacion
        .filter(([_, amountAssignedOrRejectedTasks]) => amountAssignedOrRejectedTasks > 0)
    )

    setProjectsToReviewAmount(Object.keys(numPendingTasksByProject).length)

    Object.entries(numPendingTasksByProject).forEach(([projectId, numTasks]) => {
      const projectFound = projectsData.find(project => {
        return project.id == projectId
      })
      if(projectFound) projectFound["notificationCount"] = numTasks
    })

    setProjects(projectsData);

  } catch (err) {
    // El error 403 ya no debería ocurrir, pero se mantiene el control
    console.error('Error cargando datos de proyectos asignados:', err);
    setProjects([]) // Asegura que la lista quede vacía en caso de error
  }finally{
    isLoading.value = false
  }
}
onMounted(() => {
 if(projects.value.length == 0){
   fetchAssignedProjects()
 }

})

</script>

<style scoped>
.gestion-container {
  padding: 20px;
  font-family: Arial, sans-serif;
}


.notification-badge-wrapper {
  position: absolute;
  top: 16px;
  right: 16px;
}

.titulo {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  padding: 8px 12px;
  border-radius: 6px;
  display: inline-block;
}

.cards-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  position: relative;
}

.card {
  position: relative;
  width: 100%;
  height: 220px;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  transition: transform 0.2s;

  @media (width >= 480px) {
    min-width: 320px;
  }

}


.card:hover {
  transform: translateY(-3px);
}

.card-purple {
  background: repeating-linear-gradient(
    90deg,
    #6b4de6,
    #6b4de6 40px,
    #7d5df0 40px,
    #7d5df0 80px
  );
}

.card-blue {
  background: repeating-linear-gradient(
    120deg,
    #0073e6,
    #0073e6 60px,
    #2196f3 60px,
    #2196f3 120px
  );
}

.card-body {
  background: white;
  padding: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-body p {
  margin: 0;
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.arrow {
  font-size: 20px;
  font-weight: bold;
  color: #555;
}
</style>
