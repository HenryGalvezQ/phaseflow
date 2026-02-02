// tests/components/TaskList.spec.js
import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import TaskList from '@/components/task/TaskList.vue'

vi.mock('@/store/auth', () => ({
  useAuthStore: () => ({
    user: { role: 'ROLE_ADMIN' }
  })
}))

const baseStatuses = [
  { id: 1, name: 'Pendiente', sortOrder: 1 },
  { id: 2, name: 'En progreso', sortOrder: 2 },
  { id: 3, name: 'Completada', sortOrder: 3 }
]

const baseTask = {
  id: 10,
  title: 'Test Task',
  description: 'Desc',
  priority: { name: 'Alta' },
  status: { id: 1, name: 'Pendiente' },
  startDate: '2025-01-01',
  endDate: '2025-01-10',
  user: { firstName: 'Juan', lastName: 'Pérez' }
}

describe('TaskList', () => {
  it('muestra mensaje vacío cuando no hay tareas', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [],
        taskStatuses: baseStatuses
      }
    })

    expect(wrapper.text()).toContain('No hay tareas asignadas para este proyecto.')
  })

  it('renderiza tarea con sus datos básicos', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [baseTask],
        taskStatuses: baseStatuses
      }
    })

    expect(wrapper.text()).toContain('Test Task')
    expect(wrapper.text()).toContain('Alta')
    expect(wrapper.text()).toContain('Pendiente')
  })

  it('emite "change-task-status" al seleccionar un nuevo estado', async () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [baseTask],
        taskStatuses: baseStatuses
      }
    })

    const select = wrapper.find('select.status-select')
    await select.setValue('2') // sortOrder = 2

    const emitted = wrapper.emitted('change-task-status')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toEqual({ taskId: 10, newStatusSortOrder: 2 })
  })

  it('emite "update-task" al hacer clic en modificar', async () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [baseTask],
        taskStatuses: baseStatuses
      }
    })

    const btn = wrapper.find('button.dropdown-item')
    await btn.trigger('click')

    const emitted = wrapper.emitted('update-task')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0].id).toBe(10)
  })
})
