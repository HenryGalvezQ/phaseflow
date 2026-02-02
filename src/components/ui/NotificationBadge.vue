<!-- src/components/ui/NotificationBadge.vue -->
<template>
  <div v-if="count > 0" class="notification-container">
    <svg class="bell-icon" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="white">
      <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
    </svg>
    <div class="notification-badge">
      {{ count }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    required: true,
    default: 0
  }
});
</script>

<style scoped>
.notification-container {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  background-color: #A5AEFF;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.bell-icon {
  width: 28px;
  height: 28px;
  fill: white;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  
  display: flex;
  justify-content: center;
  align-items: center;
  
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  
  background-color: #FF6E6E;
  color: white;
  font-size: 12px;
  font-weight: bold;
  
  border-radius: 50%;
  border: 2px solid white;
}
</style>