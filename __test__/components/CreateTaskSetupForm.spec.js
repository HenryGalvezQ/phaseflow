// __test__/components/CreateTaskSetupForm.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CreateTaskSetupForm from '@/components/task/CreateTaskSetupForm.vue'

// Mock de servicios y stores
vi.mock('@/services/taskService', () => ({
  createTask: vi.fn(),
  getAllPriorities: vi.fn(),
}))

vi.mock('@/services/clientService', () => ({
  getAllUsers: vi.fn(),
}))

vi.mock('@/services/projectService', () => ({
  updateProjectTaskCount: vi.fn(),
}))

vi.mock('@/store/notifications', () => ({
  useNotificationStore: () => ({
    show: vi.fn(),
  }),
}))

import { createTask, getAllPriorities } from '@/services/taskService'
import { getAllUsers } from '@/services/clientService'
import { updateProjectTaskCount } from '@/services/projectService'

const factory = (props = {}) =>
  mount(CreateTaskSetupForm, {
    props: {
      projectId: 1,
      estimatedEndDate: '2025-12-31',
      taskIndex: 0,
      totalTasks: 1,
      projectStartDate: '2025-12-01',
      previousTaskEndDate: null,
      canRemoveTask: false,
      ...props,
    },
  })

beforeEach(() => {
  vi.clearAllMocks()

  getAllPriorities.mockResolvedValue([
    { id: 1, name: 'Alta' },
    { id: 2, name: 'Media' },
  ])

  getAllUsers.mockResolvedValue({
    content: [
      { id: 5, firstName: 'Colab', lastName: 'Uno', roleName: 'colaborador' },
      { id: 6, firstName: 'Cliente', lastName: 'X', roleName: 'cliente' },
    ],
  })

  createTask.mockResolvedValue({ id: 123 })
  updateProjectTaskCount.mockResolvedValue({})
})

describe('CreateTaskSetupForm', () => {
  it('carga prioridades y colaboradores al montar', async () => {
    const wrapper = factory()
    await flushPromises()

    expect(getAllPriorities).toHaveBeenCalled()
    expect(getAllUsers).toHaveBeenCalled()

    const selects = wrapper.findAll('select.form-select')
    expect(selects[0].exists()).toBe(true)
    expect(selects[1].exists()).toBe(true)

    const optionsColab = selects[1].findAll('option')
    const hasColabUno = optionsColab.some(o => o.text().includes('Colab Uno'))
    expect(hasColabUno).toBe(true)
  })

  it('envía el formulario válido y emite "task-created"', async () => {
    const wrapper = factory()
    await flushPromises()

    await wrapper
      .find('input[placeholder="Ingrese el título de la tarea"]')
      .setValue('Tarea de prueba')

    await wrapper
      .find('textarea[placeholder="Describa los detalles de la tarea"]')
      .setValue('Descripción suficiente para que pase la validación')

    const dateInputs = wrapper.findAll('input[type="date"]')
    await dateInputs[0].setValue('2025-12-10')
    await dateInputs[1].setValue('2025-12-15')

    const selects = wrapper.findAll('select.form-select')
    await selects[0].setValue('1') // prioridad
    await selects[1].setValue('5') // colaborador

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    // El componente convierte estos valores a números antes de llamar al servicio
    expect(createTask).toHaveBeenCalledTimes(1)
    expect(createTask).toHaveBeenCalledWith({
      title: 'Tarea de prueba',
      description: 'Descripción suficiente para que pase la validación',
      startDate: '2025-12-10',
      endDate: '2025-12-15',
      priorityId: 1,
      assignedUserId: 5,
      projectId: 1,
    })

    const emitted = wrapper.emitted('task-created')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toHaveProperty('created', true)
  })

  it('al hacer clic en "Añadir Tarea" llama a updateProjectTaskCount y emite "task-added"', async () => {
    const wrapper = factory({ totalTasks: 2, projectId: 10 })
    await flushPromises()

    const addBtn = wrapper.find('button.btn-add-task')
    expect(addBtn.exists()).toBe(true)

    await addBtn.trigger('click')
    await flushPromises()

    expect(updateProjectTaskCount).toHaveBeenCalledTimes(1)
    expect(updateProjectTaskCount).toHaveBeenCalledWith(10, 3)

    const emitted = wrapper.emitted('task-added')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toHaveProperty('newTaskCount', 3)
  })
})
