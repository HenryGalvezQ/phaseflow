<template>
  <div class="mx-auto max-w-4xl rounded-lg bg-white p-3 shadow-md sm:p-4 md:p-6">
    <div class="mb-6 text-center sm:mb-8">
      <h2 class="mb-2 text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">Cronograma de Pagos por Fases</h2>
      <p class="text-sm text-gray-600 sm:text-base">Agrupe las tareas del proyecto en fases de pago. La selección debe ser secuencial.</p>
    </div>

    <!-- Barra de progreso -->
    <div class="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 sm:mb-6 sm:p-4">
      <h3 class="mb-2 text-sm font-medium text-blue-900 sm:text-base">Progreso de Asignación</h3>
      <div class="mb-2 flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-4 sm:space-y-0">
        <div class="h-2.5 flex-1 rounded-full bg-gray-200">
          <div class="h-2.5 rounded-full bg-blue-600 transition-all duration-300" :style="{ width: `${(tasksAssignedCount / projectTasks.length) * 100}%` }"></div>
        </div>
        <span class="text-xs font-medium text-blue-700 sm:text-sm">{{ tasksAssignedCount }} / {{ projectTasks.length }} tareas</span>
      </div>
      <p class="text-xs text-blue-600">
        Próxima tarea disponible:
        <strong v-if="!allTasksAssigned" class="block sm:inline">{{ projectTasks[nextAvailableTaskIndex]?.title }}</strong>
        <strong v-else class="block sm:inline">¡Todas las tareas han sido asignadas!</strong>
      </p>
    </div>

    <!-- Configuración de nueva fase -->
    <div v-if="isAddingPhase" class="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 sm:mb-6 sm:p-4">
      <h3 class="mb-3 text-sm font-medium text-yellow-900 sm:mb-4 sm:text-base">Configurando Nueva Fase de Pago</h3>
      <div class="mb-4 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
        <div class="mb-4">
          <label class="mb-1 block text-xs font-medium text-gray-700 sm:text-sm">Nombre de la Fase</label>
          <input type="text" v-model="newPhaseData.name" class="input w-full text-sm sm:text-base" placeholder="Ej: Hito 1 - Diseño"/>
        </div>
      </div>

      <!-- Información de fechas calculadas automáticamente -->
      <div v-if="newPhaseData.tasks.length > 0" class="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 sm:p-4">
        <h4 class="mb-3 flex items-center text-xs font-medium text-blue-800 sm:text-sm">
          <svg class="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          Fechas Calculadas Automáticamente
        </h4>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
          <div class="rounded-md bg-white p-2 shadow-sm sm:p-3">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500">Fecha de Inicio</p>
            <p class="mt-1 text-base font-semibold text-blue-900 sm:text-lg">{{ formatDate(calculatedDates.startDate) }}</p>
            <p class="text-xs text-gray-600">Basada en la tarea más temprana</p>
          </div>
          <div class="rounded-md bg-white p-2 shadow-sm sm:p-3">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500">Fecha de Fin</p>
            <p class="mt-1 text-base font-semibold text-blue-900 sm:text-lg">{{ formatDate(calculatedDates.endDate) }}</p>
            <p class="text-xs text-gray-600">Basada en la tarea más tardía</p>
          </div>
        </div>
      </div>

      <!-- Mensaje cuando no hay tareas seleccionadas -->
      <div v-else class="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
        <p class="text-center text-xs text-gray-600 sm:text-sm">
          <svg class="mx-auto mb-2 h-6 w-6 text-gray-400 sm:h-8 sm:w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
          </svg>
          Las fechas se calcularán automáticamente cuando selecciones las tareas
        </p>
      </div>

      <!-- Selección de tareas -->
      <div v-if="canShowTaskSelection" class="mb-4">
        <h4 class="mb-3 text-sm font-medium sm:text-base">Seleccione las tareas para esta fase (en orden):</h4>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          <div
            v-for="(task, index) in projectTasks"
            :key="task.id"
            @click="handleTaskSelection(task, !newPhaseData.tasks.some(t => t.id === task.id))"
            class="relative rounded-lg border p-2 transition-all sm:p-3"
            :class="{
              'bg-gray-200 opacity-60 cursor-default': isTaskDisabled(index),
              'bg-blue-100 border-blue-400 ring-2 ring-blue-300 cursor-pointer': newPhaseData.tasks.some(t => t.id === task.id),
              'bg-white hover:bg-gray-50 cursor-pointer': canSelectTask(index),
              'bg-gray-100 cursor-not-allowed': !isTaskDisabled(index) && !canSelectTask(index) && !newPhaseData.tasks.some(t => t.id === task.id),
            }"
          >
            <input type="checkbox" :checked="newPhaseData.tasks.some(t => t.id === task.id)" :disabled="isTaskDisabled(index) || (!canSelectTask(index) && !newPhaseData.tasks.some(t => t.id === task.id))" class="absolute right-2 top-2 h-4 w-4 rounded text-blue-600 focus:ring-blue-500"/>
            <p class="mb-2 pr-6 text-xs font-semibold sm:text-sm">{{ index + 1 }}: {{ task.title }}</p>
            <div class="space-y-1 text-xs text-gray-600">
              <p class="break-words"><strong>Fechas:</strong> {{ task.startDate }} al {{ task.endDate }}</p>
              <p class="break-words"><strong>Asignado a:</strong> {{ task.user.firstName }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-4 flex justify-end">
        <button @click="createPhaseLocal" :disabled="!canCreatePhase" class="btn btn-primary flex items-center text-sm sm:text-base">
          ✓ Confirmar Fase
        </button>
      </div>
    </div>

    <!-- Controles generales -->
    <div class="mb-4 flex flex-col space-y-2 sm:mb-6 sm:flex-row sm:items-center sm:space-x-3 sm:space-y-0">
      <button v-if="!isAddingPhase" @click="startNewPhase" :disabled="allTasksAssigned" class="btn btn-success flex items-center justify-center text-sm sm:text-base">
        + Agregar Fase de Pago
      </button>
      <button v-if="!isAddingPhase && phases.length > 0" @click="deleteLastPhase" class="btn btn-danger flex items-center justify-center text-sm sm:text-base">
        🗑️ Eliminar Última Fase
      </button>
      <button v-else @click="cancelAddPhase" class="btn btn-secondary flex items-center justify-center text-sm sm:text-base">
        X Cancelar
      </button>
    </div>

    <!-- Resumen de fases confirmadas -->
    <div class="mb-4 space-y-3 sm:mb-6 sm:space-y-4">
      <div v-for="phase in phases" :key="phase.id" class="rounded-lg border bg-white shadow-sm">
        <div class="flex flex-col space-y-2 border-b bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 sm:p-4">
          <h3 class="text-base font-medium text-gray-800 sm:text-lg">{{ phase.name }}</h3>
          <span class="self-start rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800 sm:self-auto">Confirmada</span>
        </div>
        <div class="p-3 sm:p-4">
          <p class="mb-3 break-words text-xs text-gray-600 sm:text-sm"><strong>Período de Pago:</strong> {{ phase.startDate }} al {{ phase.endDate }}</p>
          <h4 class="mb-2 text-xs font-semibold text-gray-700 sm:text-sm">Tareas Incluidas:</h4>
          <div class="space-y-2">
            <div v-for="task in phase.tasks" :key="task.id" class="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-green-50 p-2 text-xs text-green-900 sm:gap-x-3 sm:text-sm">
              <strong class="font-semibold">{{ projectTasks.findIndex(pTask => pTask.id === task.id) + 1 }}: {{ task.title }}</strong>
              <span class="text-gray-500">-</span>
              <span class="text-xs">[{{ task.startDate }} a {{ task.endDate }}]</span>
              <span class="text-gray-500">-</span>
              <span class="text-xs">Asignado a: {{ task.user.firstName }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Botón finalizar -->
    <div class="mt-6 border-t pt-4 text-center sm:mt-8 sm:pt-6">
      <button @click="finishConfiguration" :disabled="!canFinishConfiguration" class="btn btn-primary w-full px-4 py-2 text-base font-medium sm:w-auto sm:px-6 sm:py-3 sm:text-lg">
        Finalizar y Aprobar Proyecto
      </button>
      <p v-if="!canFinishConfiguration" class="mt-2 text-xs text-gray-500 sm:text-sm">
        Debes asignar todas las tareas en fases para poder terminar.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { createPhase } from '@/services/phaseService'

const { projectTasks, projectId } = defineProps({
  projectTasks: { type: Array, required: true },
  projectId: { type: Number, required: true },
})
const emit = defineEmits(['schedule-configured', 'cancel'])

const phases = ref([])
const isAddingPhase = ref(false)
const nextAvailableTaskIndex = ref(0)

const newPhaseData = ref({
  name: '',
  startDate: '',
  endDate: '',
  amount: 0,
  tasks: [],
})

// Función para formatear fechas de forma más legible
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Función para calcular las fechas basándose en las tareas seleccionadas
const calculateDatesFromTasks = (tasks) => {
  if (tasks.length === 0) {
    return { startDate: '', endDate: '' }
  }

  const startDates = tasks.map(task => new Date(task.startDate))
  const endDates = tasks.map(task => new Date(task.endDate))

  const earliestStart = new Date(Math.min(...startDates))
  const latestEnd = new Date(Math.max(...endDates))

  return {
    startDate: earliestStart.toISOString().split('T')[0],
    endDate: latestEnd.toISOString().split('T')[0]
  }
}

// Computed para las fechas calculadas
const calculatedDates = computed(() => {
  return calculateDatesFromTasks(newPhaseData.value.tasks)
})

// Watcher para actualizar las fechas automáticamente cuando cambian las tareas
watch(() => newPhaseData.value.tasks, (newTasks) => {
  const dates = calculateDatesFromTasks(newTasks)
  newPhaseData.value.startDate = dates.startDate
  newPhaseData.value.endDate = dates.endDate
}, { deep: true })

// Computed para determinar si se puede mostrar la selección de tareas
const canShowTaskSelection = computed(() => {
  return isAddingPhase.value && 
        newPhaseData.value.name.trim() !== '' &&
        !allTasksAssigned.value
})

const startNewPhase = () => {
  isAddingPhase.value = true
  newPhaseData.value = {
    name: `Fase de Pago ${phases.value.length + 1}`,
    startDate: '',
    endDate: '',
    amount: 0,
    tasks: [],
  }
}

const cancelAddPhase = () => { 
  isAddingPhase.value = false 
  // Limpiar los datos de la nueva fase
  newPhaseData.value = {
    name: '',
    startDate: '',
    endDate: '',
    amount: 0,
    tasks: [],
  }
}

const isTaskDisabled = idx => idx < nextAvailableTaskIndex.value

const canSelectTask = idx => {
  if (!isAddingPhase.value) return false
  if (newPhaseData.value.tasks.length === 0) return idx === nextAvailableTaskIndex.value
  const maxIdx = Math.max(...newPhaseData.value.tasks.map(t => projectTasks.findIndex(pt => pt.id === t.id)))
  return idx === maxIdx + 1
}

const handleTaskSelection = (task, select) => {
  const idx = projectTasks.findIndex(pt => pt.id === task.id)
  if (select && canSelectTask(idx)) {
    newPhaseData.value.tasks.push(task)
  } else if (!select) {
    const removeIdx = newPhaseData.value.tasks.findIndex(t => t.id === task.id)
    // Remover la tarea y todas las siguientes para mantener la secuencia
    newPhaseData.value.tasks = newPhaseData.value.tasks.slice(0, removeIdx)
  }
}

const createPhaseLocal = () => {
  if (canCreatePhase.value && newPhaseData.value.tasks.length) {
    // Crear la fase con las fechas ya calculadas automáticamente
    const phaseToCreate = {
      id: Date.now(),
      name: newPhaseData.value.name,
      startDate: newPhaseData.value.startDate,
      endDate: newPhaseData.value.endDate,
      amount: newPhaseData.value.amount,
      tasks: [...newPhaseData.value.tasks]
    }
    
    phases.value.push(phaseToCreate)
    nextAvailableTaskIndex.value += newPhaseData.value.tasks.length
    isAddingPhase.value = false
    
    // Limpiar los datos para la siguiente fase
    newPhaseData.value = {
      name: '',
      startDate: '',
      endDate: '',
      amount: 0,
      tasks: [],
    }
  }
}

const deleteLastPhase = () => {
  if (phases.value.length) {
    const last = phases.value.pop()
    nextAvailableTaskIndex.value -= last.tasks.length
  }
}

const tasksAssignedCount = computed(() => phases.value.reduce((sum, p) => sum + p.tasks.length, 0))
const allTasksAssigned = computed(() => nextAvailableTaskIndex.value >= projectTasks.length)
const canCreatePhase = computed(() => 
  newPhaseData.value.name && 
  newPhaseData.value.tasks.length > 0
)
const canFinishConfiguration = computed(() => allTasksAssigned.value && !isAddingPhase.value)

const finishConfiguration = async () => {
  try {
    for (const phase of phases.value) {
      await createPhase({
        name: phase.name,
        startDate: phase.startDate,
        endDate: phase.endDate,
        amount: phase.amount,
        projectId: projectId,
        taskIds: phase.tasks.map(t => t.id),
      })
    }
    emit('schedule-configured')
  } catch (err) {
    console.error('Error guardando fases:', err)
  }
}
</script>

<style scoped>
.input { 
  @apply block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm;
}
.btn { 
  @apply inline-flex items-center justify-center rounded-lg border px-4 py-2 font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50;
}
.btn-primary { 
  @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500;
}
.btn-success { 
  @apply bg-green-600 text-white hover:bg-green-700 focus:ring-green-500;
}
.btn-danger { 
  @apply bg-red-600 text-white hover:bg-red-700 focus:ring-red-500;
}
.btn-secondary { 
  @apply border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-indigo-500;
}
</style>