import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import AddTaskPriorityModal from '@/components/task-priority/AddTaskPriorityModal.vue'

describe('AddTaskPriorityModal', () => {
  it('emite createPriority con datos válidos', async () => {
    const wrapper = mount(AddTaskPriorityModal)

    await wrapper.find('input[type="text"]').setValue('Alta')
    await wrapper.find('input[type="number"]').setValue(1)

    await wrapper.find('button.btn-primary').trigger('click')

    const emitted = wrapper.emitted('createPriority')
    expect(emitted).toBeTruthy()
    expect(emitted[0][0]).toEqual({
      name: 'Alta',
      level: 1
    })
  })

  it('emite close al cancelar', async () => {
    const wrapper = mount(AddTaskPriorityModal)
    await wrapper.find('button.btn-secondary').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })
})
