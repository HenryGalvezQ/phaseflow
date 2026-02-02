import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import CreateTaskStatusModal from '@/components/task-status/CreateTaskStatusModal.vue'
import * as service from '@/services/taskStatusService'

vi.mock('@/services/taskStatusService')

describe('CreateTaskStatusModal', () => {
  it('crea estado y emite created', async () => {
    service.createTaskStatus.mockResolvedValue({})

    const wrapper = mount(CreateTaskStatusModal)

    await wrapper.find('input[type="text"]').setValue('En revisión')
    await wrapper.find('input[type="number"]').setValue(2)
    await wrapper.find('button.btn-primary').trigger('click')

    expect(service.createTaskStatus).toHaveBeenCalled()
    expect(wrapper.emitted('created')).toBeTruthy()
  })
})
