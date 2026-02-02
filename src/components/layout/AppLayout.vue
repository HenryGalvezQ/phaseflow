<!-- src/components/layout/AppLayout.vue -->
<template>
  <div class="flex min-h-screen bg-gray-100">
    <!-- SideBar ocupa toda la altura de la primera columna -->
    <SideBar />

    <!-- Aquí van TopBar (o slot) y el contenido principal, a la derecha de SideBar -->
    <div class="flex-1 flex flex-col max-w-full overflow-hidden">
      <!-- Slot para topbar; si no se inyecta nada, se renderiza TopBarHome -->
      <template v-if="$slots.topbar">
        <slot name="topbar" />
      </template>
      <template v-else>
        <TopBarHome />
      </template>

      <!-- Contenido principal debajo de TopBar, en la columna B–D -->
      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import TopBarHome from './TopBarHome.vue'
import SideBar from './SideBar.vue'
</script>
