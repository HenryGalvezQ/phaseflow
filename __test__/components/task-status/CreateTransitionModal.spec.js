import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import CreateTransitionModal from '@/components/task-status/CreateTransitionModal.vue'
import * as service from '@/services/taskStatusTransitionService'

vi.mock('@/services/taskStatusTransitionService')

describe('CreateTransitionModal', () => {
  it('crea transición válida', async () => {
    service.createTransition.mockResolvedValue({})

    const wrapper = mount(CreateTransitionModal, {
      props: {
        statuses: [
          { id: 1, name: 'Pendiente' },
          { id: 2, name: 'En progreso' }
        ]
      }
    })

    const selects = wrapper.findAll('select')
    await selects[0].setValue(1)
    await selects[1].setValue(2)
    await selects[2].setValue(1)

    await wrapper.find('button.btn-primary').trigger('click')

    expect(service.createTransition).toHaveBeenCalled()
    expect(wrapper.emitted('created')).toBeTruthy()
  })
})
