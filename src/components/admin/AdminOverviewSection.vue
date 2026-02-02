<template>
  <div class="gestion-container">
    <h2 class="titulo">Gestión General</h2>
    <div class="cards-container">
      <div class="card card-purple" @click="aprobarSolicitudes">
        <NotificationBadge :count="pendingRequestsCount" />
        <div class="card-body">
          <p>Aprobar nuevas solicitudes de proyectos</p>
          <span class="arrow">→</span>
        </div>
      </div>

      <div class="card card-blue" @click="goToProjectsListView">
        <NotificationBadge :count="projectsWithReviewCount" />
        <div class="card-body">
          <p>Gestionar proyectos de investigación</p>
          <span class="arrow">→</span>
        </div>
      </div>

      <div class="card card-gray" @click="goToAdminDashboard">
        <div class="card-body">
          <p>Dashboard General</p>
          <span class="arrow">→</span>
        </div>
      </div>
      <div class="card card-green" @click="goToUsersView">
        <div class="card-body">
          <p>Gestionar Usuarios</p>
          <span class="arrow">→</span>
        </div>
      </div>

      <div class="card card-orange" @click="goToProjectTypesView">
        <div class="card-body">
          <p>Gestionar Tipos de Proyectos</p>
          <span class="arrow">→</span>
        </div>
      </div>

      <div class="card card-purple" @click="goToTaskPrioritiesView">
        <div class="card-body">
          <p>Gestionar Prioridades de Tareas</p>
          <span class="arrow">→</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import NotificationBadge from "@/components/ui/NotificationBadge.vue";
import { getAdminNotificationCounts } from "@/services/notificationService";
import { getProjectStatus, updateProjectStatus } from "../../services/projectService";

const router = useRouter();
const pendingRequestsCount = ref(0);
const projectsWithReviewCount = ref(0);
const isLoading = ref(true);

function goToProjectsListView() {
  router.push({ name: "projects-list" });
}

const aprobarSolicitudes = () => {
  router.push({ name: "project-request" });
};

function goToUsersView() {
  router.push({ name: "users" });
}

function goToProjectTypesView() {
  router.push({ name: "project-type" });
}

function goToAdminDashboard() {
  router.push({ name: "admin-dashboard" });
}

function goToTaskPrioritiesView() {
  router.push('/task-priorities');
}

onMounted(async () => {
  try {
    const counts = await getAdminNotificationCounts();
    pendingRequestsCount.value = counts.pendingRequests;
    projectsWithReviewCount.value = counts.projectsWithReview;
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
.gestion-container {
  padding: 20px;
  font-family: Arial, sans-serif;
}

.titulo {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  padding: 8px 12px;
  border-radius: 6px;
  display: inline-block;
  color: #1f2937;
}

.cards-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.card {
  width: 320px;
  height: 220px;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  transition: transform 0.2s;
  position: relative;
}

.card:hover {
  transform: translateY(-3px);
}

.card-purple {
  background: repeating-linear-gradient(90deg, #6b4de6, #6b4de6 40px, #7d5df0 40px, #7d5df0 80px);
}

.card-gray {
  background: repeating-linear-gradient(90deg, #cccccc, #cccccc 40px, #c4c1cc 40px, #c4c1cc 80px);
}

.card-blue {
  background: repeating-linear-gradient(120deg, #0073e6, #0073e6 60px, #2196f3 60px, #2196f3 120px);
}

.card-green {
  background: repeating-linear-gradient(90deg, #059669, #059669 40px, #10b981 40px, #10b981 80px);
}

.card-orange {
  background: repeating-linear-gradient(120deg, #ea580c, #ea580c 60px, #f97316 60px, #f97316 120px);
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
