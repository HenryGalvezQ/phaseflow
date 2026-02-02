import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import ProjectsListView from '@/views/ProjectsListView.vue'

// Router mínimo para evitar errores de route.path
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: ProjectsListView }
  ]
})

describe('HU 59 - Responsiveness general', () => {
  it('se monta correctamente en modo móvil sin errores', async () => {

    // Inicializar Pinia
    const pinia = createPinia()
    setActivePinia(pinia)

    // Mount con Router y Pinia
    const wrapper = mount(ProjectsListView, {
      global: {
        plugins: [pinia, router],
        stubs: {
          RouterLink: true,
          RouterView: true
        }
      }
    })

    // Simulación móvil
    wrapper.element.style.width = '360px'

    await router.isReady()

    expect(wrapper.exists()).toBe(true)
  })
})
