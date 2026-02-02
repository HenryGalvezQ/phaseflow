import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import EditTaskStatusModal from '@/components/task-status/EditTaskStatusModal.vue'
import * as service from '@/services/taskStatusService'

vi.mock('@/services/taskStatusService')

describe('EditTaskStatusModal', () => {
  it('actualiza estado y emite updated', async () => {
    service.updateTaskStatus.mockResolvedValue({})

    const wrapper = mount(EditTaskStatusModal, {
      props: {
        status: { id: 1, name: 'Pendiente' }
      }
    })

    await wrapper.find('input').setValue('Completado')
    await wrapper.find('button.btn-primary').trigger('click')

    expect(service.updateTaskStatus).toHaveBeenCalledWith(1, { name: 'Completado' })
    expect(wrapper.emitted('updated')).toBeTruthy()
  })
})
