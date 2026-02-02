<template>
  <div v-if="visible" class="overlay">
    <div class="modal">
      
      <div class="icon-container">
        <svg class="icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
        </svg>
      </div>

      <h3 class="modal-title">
        Nuevos Proyectos Asignados
      </h3>
      
      <p class="modal-text">
        Tienes <strong>{{ projectCount }}</strong> proyectos nuevos que requieren la configuración de sus montos.
      </p>
      
      <div class="buttons">
        <button @click="onConfirm" class="btn-ok">
          Entendido
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, required: true },
  projectCount: { type: Number, required: true, default: 0 }
});

const emit = defineEmits(['close']);

function onConfirm() {
  emit('close');
}
</script>

<style scoped>
/* --- ESTILOS MEJORADOS --- */

/* Animación para la aparición del modal */
@keyframes zoomIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(17, 24, 39, 0.6); /* Fondo más oscuro */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

.modal {
  background-color: #fff;
  padding: 2rem 2.5rem;
  border-radius: 12px;
  width: 90%;
  max-width: 420px;
  text-align: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  animation: zoomIn 0.2s ease-out;
}

.icon-container {
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background-color: #E0E7FF; /* Azul muy claro */
  border-radius: 50%;
}

.icon {
  width: 36px;
  height: 36px;
  color: #4F46E5; /* Azul índigo */
}

.modal-title {
  font-size: 1.25rem; /* 20px */
  font-weight: 600;
  color: #111827; /* Casi negro */
  margin-bottom: 0.5rem;
}

.modal-text {
  color: #4B5563; /* Gris oscuro */
  margin-bottom: 1.75rem;
  line-height: 1.6;
}

.buttons {
  display: flex;
  justify-content: center;
}

.btn-ok {
  width: 100%;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  background-color: #4F46E5; /* Azul índigo */
  color: white;
  font-weight: 500;
  font-size: 1rem;
  transition: background-color 0.2s ease-in-out;
}

.btn-ok:hover {
  background-color: #4338CA; /* Azul índigo más oscuro */
}
</style>