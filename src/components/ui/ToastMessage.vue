<!-- src/components/ui/ToastMessage.vue -->
<template>
  <div v-if="visible" :class="['toast', typeClass]">
    <span class="toast__text">{{ message }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useNotificationStore } from '@/store/notifications'

const store = useNotificationStore()

const visible = computed(() => store.visible)
const message = computed(() => store.message)
const typeClass = computed(() => {
  switch (store.type) {
    case 'success': return 'toast-success'
    case 'error': return 'toast-error'
    case 'info': return 'toast-info'
    case 'warning': return 'toast-warning'
    default: return 'toast-default'
  }
})
</script>

<style scoped>
/* Posicionamiento general */
.toast {
  @apply fixed top-6 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-lg text-white font-semibold text-sm sm:text-base flex items-center space-x-2;
  animation: fadeInOut 3s ease-in-out forwards;
}

/* Tipos de mensaje */
.toast-success {
  @apply bg-green-600;
}
.toast-error {
  @apply bg-red-600;
}
.toast-info {
  @apply bg-blue-600;
}
.toast-warning {
  @apply bg-yellow-500 text-gray-900;
}

/* Texto interno */
.toast__text {
  @apply whitespace-pre-line;
}

/* Animación (opcional) */
@keyframes fadeInOut {
  0% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
  10% { opacity: 1; transform: translateX(-50%) translateY(0); }
  90% { opacity: 1; transform: translateX(-50%) translateY(0); }
  100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
}
</style>
