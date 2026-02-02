<template>
  <div class="gestion-container">
    <h2 class="titulo">Gestión Contable</h2>
    <div class="cards-container">

      <!-- Card Proyectos por Configurar -->
      <RouterLink to="/projects-to-setup" class="card card-orange" @click="gestionarProyectosPorConfigurar">
        <div class="notification-badge-wrapper">
          <NotificationBadge :count="unconfiguredCount" />
        </div>
        <div class="card-body">
          <p>Proyectos por Configurar</p>
          <span class="arrow">→</span>
        </div>
      </RouterLink>

      <!-- Card Proyectos Configurados -->
      <RouterLink to="/projects" class="card card-green" @click="gestionarProyectosConfigurados">
        <div class="notification-badge-wrapper">
          <NotificationBadge :count="configuredCount" />
        </div>
        <div class="card-body">
          <p>Proyectos Configurados</p>
          <span class="arrow">→</span>
        </div>
      </RouterLink>

      <!-- NUEVA Card Dashboard Contable -->
      <RouterLink to="/accountant-dashboard" class="card card-blue" @click="irAlDashboardFinanciero">
        <!-- Puedes agregar un badge si lo necesitas más adelante -->
        <!-- <div class="notification-badge-wrapper">
          <NotificationBadge :count="0" />
        </div> -->
        <div class="card-body">
          <p>Dashboard Financiero</p>
          <span class="arrow">→</span>
        </div>
      </RouterLink>

    </div>
  </div>
</template>

<script setup>
import NotificationBadge from '@/components/ui/NotificationBadge.vue';
import { RouterLink } from 'vue-router'; // Asegúrate de importar RouterLink

// Se definen los props para recibir los conteos desde HomeView
defineProps({
  unconfiguredCount: {
    type: Number,
    default: 0
  },
  configuredCount: {
    type: Number,
    default: 0
  }
});

// Se definen los eventos que se enviarán al componente padre (HomeView)
// Se añade un nuevo evento para el dashboard
const emit = defineEmits(['show-unconfigured-list', 'show-configured-list', 'navigate-to-financial-dashboard']);

const gestionarProyectosPorConfigurar = () => {
  emit('show-unconfigured-list');
}

const gestionarProyectosConfigurados = () => {
  emit('show-configured-list');
}

// Nueva función para emitir evento del dashboard (opcional, podrías manejar la navegación directamente con RouterLink)
const irAlDashboardFinanciero = () => {
  emit('navigate-to-financial-dashboard');
}

</script>

<style scoped>
/* --- INICIO: Estilos consistentes con AdminOverviewSection --- */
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
  /* NUEVO: Se añade position: relative para posicionar la insignia */
  position: relative;
  width: 320px;
  height: 220px;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  transition: transform 0.2s;
}

.card:hover {
  transform: translateY(-3px);
}

.card-green {
  background: repeating-linear-gradient(
    90deg,
    #059669,
    #059669 40px,
    #10B981 40px,
    #10B981 80px
  );
}

.card-orange {
  background: repeating-linear-gradient(
    120deg,
    #EA580C,
    #EA580C 60px,
    #F97316 60px,
    #F97316 120px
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
/* --- FIN: Estilos consistentes --- */

/* --- INICIO: Nuevos estilos para posicionar la insignia --- */
.notification-badge-wrapper {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 10;
}
/* --- FIN: Nuevos estilos --- */
</style>
