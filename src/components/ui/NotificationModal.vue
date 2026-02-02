<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="overlay" @click.self="handleOverlayClick">
        <div class="modal">

          <!-- Slot para el icono personalizado -->
          <div class="icon-container" :style="{ backgroundColor: iconBgColor }">
            <slot name="icon">
              <svg class="icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
            </slot>
          </div>

          <!-- Slot para el título -->
          <h3 class="modal-title">
            <slot name="title">{{ title }}</slot>
          </h3>

          <!-- Slot para el contenido principal -->
          <div class="modal-text">
            <slot>{{ message }}</slot>
          </div>

          <!-- Slot para los botones -->
          <div class="buttons">
            <slot name="buttons" :onConfirm="onConfirm" :onCancel="onCancel">
              <button
                v-if="showCancelButton"
                @click="onCancel"
                class="btn-cancel"
              >
                {{ cancelText }}
              </button>
              <button
                @click="onConfirm"
                class="btn-ok"
                :style="{ backgroundColor: confirmButtonColor }"
              >
                {{ confirmText }}
              </button>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Notificación'
  },
  message: {
    type: String,
    default: ''
  },
  confirmText: {
    type: String,
    default: 'Entendido'
  },
  cancelText: {
    type: String,
    default: 'Cancelar'
  },
  showCancelButton: {
    type: Boolean,
    default: false
  },
  closeOnOverlay: {
    type: Boolean,
    default: false
  },
  iconBgColor: {
    type: String,
    default: '#e8f4fd'
  },
  confirmButtonColor: {
    type: String,
    default: '#2563eb'
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const onConfirm = () => {
  emit('confirm')
  emit('update:modelValue', false)
}

const onCancel = () => {
  emit('cancel')
  emit('update:modelValue', false)
}

const handleOverlayClick = () => {
  if (props.closeOnOverlay) {
    emit('update:modelValue', false)
  }
}
</script>

<style scoped>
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
  z-index: 9999;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.icon-container {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: #e8f4fd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.icon {
  width: 32px;
  height: 32px;
  color: #2563eb;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 12px 0;
  text-align: center;
}

.modal-text {
  font-size: 15px;
  color: #6b7280;
  margin: 0 0 24px 0;
  text-align: center;
  line-height: 1.5;
}

.buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn-ok,
.btn-cancel {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-ok {
  background-color: #2563eb;
  color: white;
}

.btn-ok:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
}

.btn-cancel {
  background-color: #f3f4f6;
  color: #6b7280;
}

.btn-cancel:hover {
  background-color: #e5e7eb;
}

/* Transiciones */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: scale(0.9) translateY(20px);
}
</style>
