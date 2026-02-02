<!-- src/components/task/DeleteTaskForm.vue -->
<template>
  <div v-if="visible" class="overlay">
    <div class="modal">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Eliminar Tarea</h3>
      <p class="text-gray-700">
        ¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer.
      </p>
      <div class="buttons">
        <button @click="onCancel">Cancelar</button>
        <button @click="onConfirm" class="bg-red-600 hover:bg-red-700 text-white">
          Eliminar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useNotificationStore } from '@/store/notifications'

const props = defineProps({
  visible: { type: Boolean, required: true },
  taskId: { type: [Number, String], required: false } // opcional si necesitas saber ID
})
const emit = defineEmits(['close'])

function onCancel() {
  emit('close', { confirmed: false })
}

function onConfirm() {
  // Aquí, típicamente llamarías a tu servicio para eliminar la tarea antes de notificar.
  // Pero si en tu componente padre gestionas la llamada de borrado, simplemente notificas y emites.
  const notify = useNotificationStore()
  notify.show('Se ha eliminado la tarea', 'success')
  emit('close', { confirmed: true })
}
</script>

<style scoped>
/* Copiado tal cual de DeleteProjectForm.vue para mantener estilos idénticos */

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal {
  background-color: #fff;
  padding: 1.5rem;
  border-radius: 0.5rem;
  width: 90%;
  max-width: 400px;
}
.buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 1.25rem;
}
.buttons button {
  flex: 1;
  padding: 0.5rem;
  margin: 0 0.25rem;
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
}
.buttons button:first-child {
  background-color: #ccc;
  color: #333;
}
.buttons button:last-child {
  background-color: #f44336;
  color: white;
}
</style>
