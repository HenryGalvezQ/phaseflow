<template>
  <div
    :class="[
      'bg-white rounded-lg shadow-md p-6 border-l-4 transition-all duration-300',
      { 'cursor-pointer hover:shadow-lg': clickable },
      { 'ring-2 ring-offset-2': selected },
      { 'opacity-50 pointer-events-none': loading && !value } /* Mostrar opacidad si está cargando y no hay valor inicial */
    ]"
    :style="{ borderColor: color, ...(selected && { ringColor: color }) }"
    @click="handleClick"
  >
    <div class="flex items-start justify-between">
      <div class="flex-1 mr-4">
        <p class="text-sm text-gray-600 font-medium truncate">{{ title }}</p>


        <p
          v-if="!loading"
          class="text-2xl font-bold text-gray-800 mt-1 transition-all duration-300"
          :class="{ 'blur-sm select-none': isSensitive && !showSensitive }"
        >
          {{ (isSensitive && !showSensitive) ? '******' : value }}
        </p>
        <div v-else class="h-8 w-24 bg-gray-200 rounded animate-pulse mt-1"></div>

        <p
          v-if="subtitle && !loading"
          class="text-xs text-gray-500 mt-1 transition-all duration-300"
            :class="{ 'blur-sm select-none': isSensitive && !showSensitive }"
          >
            {{ (isSensitive && !showSensitive) ? '*****' : subtitle }}
          </p>
          <div v-else-if="subtitle && loading" class="h-4 w-32 bg-gray-200 rounded animate-pulse mt-1"></div>


        <!-- <p v-if="clickable && !loading" class="text-xs text-blue-600 mt-2 font-medium">
          {{ selected ? 'Ocultar detalles' : 'Click para ver detalles' }}
        </p> -->
        <div v-else-if="clickable && loading" class="h-4 w-24 bg-gray-200 rounded animate-pulse mt-2"></div>
      </div>

      <div v-if="!loading" class="p-3 rounded-full flex-shrink-0" :style="{ backgroundColor: `${color}20` }">

        <svg v-if="iconName === 'FileText'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :style="{ color }"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
        <svg v-else-if="iconName === 'AlertTriangle'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :style="{ color }"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        <svg v-else-if="iconName === 'Clock'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :style="{ color }"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <svg v-else-if="iconName === 'TrendingUp'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :style="{ color }"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
        </div>
      <div v-else class="p-3 rounded-full bg-gray-200 flex-shrink-0">
          <div class="h-6 w-6 bg-gray-300 rounded-full"></div> </div>
      </div>
  </div>
</template>

<script setup>
// INICIO DE LA CORRECCIÓN: Importar 'computed'
import { defineProps, defineEmits, computed } from 'vue';

const props = defineProps({
  // 'iconName' se elimina de las props, ahora se espera 'icon'
  icon: String,
  title: String,
  value: [String, Number],
  subtitle: String,
  color: String,
  cardType: String,
  clickable: Boolean,
  selected: Boolean,
  loading: Boolean,
  isSensitive: { type: Boolean, default: false }, // Prop para indicar si el valor es sensible
  showSensitive: { type: Boolean, default: true } // Prop para controlar la visibilidad
});

// 'iconName' ahora es una propiedad computada que depende de 'props.icon'
const iconName = computed(() => props.icon);
// FIN DE LA CORRECCIÓN

const emit = defineEmits(['click']);

const handleClick = () => {
  if (props.clickable && !props.loading) {
    emit('click', props.cardType);
  }
};
</script>

<style scoped>
/* Estilos para el placeholder de carga (opcional, Tailwind maneja la base) */
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
/* Estilo para truncar texto si es muy largo */
.truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
