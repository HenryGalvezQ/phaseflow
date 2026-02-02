<!-- src/components/task/TaskStepper.vue -->
<template>
  <div class="stepper-container mb-6">
    <div class="stepper-header">
      <h3 class="text-lg font-semibold mb-4">Progreso de Tareas</h3>
    </div>

    <div class="stepper-wrapper">
      <div class="stepper-line" :style="{ '--progress-width': progressPercentage + '%' }"></div>

      <div
        v-for="(step, index) in steps"
        :key="index"
        class="stepper-step"
        :class="getStepClass(index)"
      >
        <div class="step-circle">
          <span v-if="index < currentStep" class="step-icon">✓</span>
          <span v-else class="step-number">{{ index + 1 }}</span>
        </div>
        <div class="step-label">
          <span class="step-title">{{ step.title }}</span>
          <span class="step-subtitle">{{ step.subtitle }}</span>
        </div>
      </div>
    </div>

    <div class="stepper-progress-text mt-4">
      <span class="text-sm text-gray-600">
        Tarea {{ currentStep + 1 }} de {{ totalSteps }}
      </span>
      <span class="text-sm text-gray-600 float-right">
        {{ Math.round(progressPercentage) }}% completado
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentStep: { type: Number, required: true },
  totalSteps: { type: Number, required: true },
  steps: { type: Array, default: () => [] }
})

const progressPercentage = computed(() => {
  if (props.totalSteps === 0 || props.currentStep === 0) return 0
  return ((props.currentStep - 1) / (props.totalSteps - 1)) * 100
})

const getStepClass = (index) => {
  return {
    'step-completed': index < props.currentStep,
    'step-current': index === props.currentStep,
    'step-pending': index > props.currentStep
  }
}
</script>

<style scoped>
.stepper-container {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stepper-wrapper {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin: 2rem 0;
  overflow-x: auto;
}

.stepper-line {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  height: 3px;
  background: #e5e7eb;
  border-radius: 2px;
  z-index: 1;
}

.stepper-line::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
  border-radius: 2px;
  width: var(--progress-width, 0%);
  transition: width 0.3s ease;
}

.stepper-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
  min-width: 120px;
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
  margin-bottom: 0.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.step-completed .step-circle {
  background: #10b981;
  color: white;
}

.step-current .step-circle {
  background: #3b82f6;
  color: white;
  animation: pulse 2s infinite;
}

.step-pending .step-circle {
  background: #f3f4f6;
  color: #6b7280;
  border: 2px solid #e5e7eb;
}

.step-label {
  text-align: center;
  max-width: 100px;
}

.step-title {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 2px;
}

.step-subtitle {
  display: block;
  font-size: 10px;
  color: #6b7280;
}

.step-completed .step-title {
  color: #10b981;
}

.step-current .step-title {
  color: #3b82f6;
}

.step-icon {
  font-size: 16px;
  font-weight: bold;
}

.step-number {
  font-size: 14px;
  font-weight: 600;
}

.stepper-progress-text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .stepper-wrapper {
    flex-direction: column;
    gap: 1rem;
  }

  .stepper-line {
    display: none;
  }

  .stepper-step {
    flex-direction: row;
    min-width: auto;
    width: 100%;
    justify-content: flex-start;
    gap: 1rem;
  }

  .step-label {
    text-align: left;
    max-width: none;
  }
}
</style>
