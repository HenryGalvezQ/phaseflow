import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import UpdateTaskPriorityModal from '@/components/task-priority/UpdateTaskPriorityModal.vue'
import * as service from '@/services/taskPriorityService'

vi.mock('@/services/taskPriorityService')

describe('UpdateTaskPriorityModal', () => {
  it('carga prioridad y emite updatePriority', async () => {
    service.getTaskPriorityById.mockResolvedValue({
      name: 'Media',
      level: 2
    })

    const wrapper = mount(UpdateTaskPriorityModal, {
      props: { priorityId: 1 }
    })

    await new Promise(r => setTimeout(r))

    await wrapper.find('input[type="text"]').setValue('Alta')
    await wrapper.find('button.btn-primary').trigger('click')

    const emitted = wrapper.emitted('updatePriority')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0].name).toBe('Alta')
  })
})
