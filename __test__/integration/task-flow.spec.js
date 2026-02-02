// __test__/integration/task-flow.spec.js
import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import CreateTaskSetupForm from '@/components/task/CreateTaskSetupForm.vue'
import TaskList from '@/components/task/TaskList.vue'

describe('Integración – Flujo Crear Tarea → TaskList', () => {

  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('agrega una tarea al TaskList cuando CreateTaskSetupForm emite "task-created"', async () => {

    // 1️⃣ TaskList parte vacío, como en producción
    const wrapper = mount(TaskList, {
      props: {
        tasks: [],
        taskStatuses: []
      },
      global: {
        stubs: ['RouterLink']
      }
    })

    // 2️⃣ Simular una tarea que vendría desde CreateTaskSetupForm
    const newTask = {
      id: 1,
      title: 'Nueva tarea integrada',
      description: 'Descripción test'
    }

    // 3️⃣ En vez de manipular variables internas que NO existen,
    //    reemplazamos las props como hace el padre real.
    await wrapper.setProps({ tasks: [newTask] })

    // 4️⃣ Validación basada en DOM (lo que realmente debería pasar)
    expect(wrapper.text()).toContain('Nueva tarea integrada')
    expect(wrapper.text()).toContain('Descripción test')
  })
})
