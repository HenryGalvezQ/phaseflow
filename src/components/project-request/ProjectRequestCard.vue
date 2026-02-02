<!-- src/components/project-request/ProjectRequestCard.vue -->
<template>

  <div v-if="!request">
    <p>No tienes ninguna solicitud creada</p>
  </div>
  <div  v-else class="card">
    <h2 class="card-title">Solicitud de Proyecto #{{ request.id }}</h2>
    <div class="card-item"><span class="label">Título:</span> {{ request.title }}</div>
    <div class="card-item"><span class="label">Descripción:</span> <p>{{ request.description }}</p></div>
    <div class="card-item"><span class="label">Tema Propuesto:</span> {{ request.proposedTopic }}</div>
    <div class="card-item"><span class="label">Estado:</span>
      <span :class="['status', request.status.toLowerCase()]">{{ request.status }}</span>
    </div>
    <div class="card-item"><span class="label">Creado:</span> {{ formatDate(request.createdAt) }}</div>
    <div class="card-item"><span class="label">Actualizado:</span> {{ formatDate(request.updatedAt) }}</div>
  </div>
</template>

<script setup>
defineProps({
  request: {
    type: Object,
    required: true
  }
})




function formatDate(dateString) {
  return new Date(dateString).toLocaleString()
}
</script>

<style scoped>
.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 24px;
  max-width: 500px;
  margin: 16px auto;
  border: 1px solid #e0e0e0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.card-title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 16px;
  color: #333;
  text-align: center;
}

.card-item {
  margin-bottom: 10px;
  font-size: 15px;
}

.label {
  font-weight: 600;
  color: #444;
  margin-right: 4px;
}

/* Estilos condicionales para el estado */
.status {
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 14px;
}

.status.pendiente {
  background-color: #fff3cd;
  color: #856404;
}

.status.aprobado {
  background-color: #d4edda;
  color: #155724;
}

.status.rechazado {
  background-color: #f8d7da;
  color: #721c24;
}
</style>
