import { mount } from '@vue/test-utils'
import ProjectRequestDetailModal from '@/components/project-request/ProjectRequestDetailModal.vue'

const solicitud = {
  id: 1,
  title: 'Proyecto IA',
  description: 'Desc',
  proposedTopic: 'IA',
  status: 'REVISANDO',
  createdAt: '2024-01-01',
  user: { firstName: 'Juan', lastName: 'Perez' }
}

describe('ProjectRequestDetailModal', () => {
  it('emite evento close', async () => {
    const wrapper = mount(ProjectRequestDetailModal, {
      props: { visible: true, solicitud }
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('emite evento create-project', async () => {
    const wrapper = mount(ProjectRequestDetailModal, {
      props: { visible: true, solicitud }
    })

    const btns = wrapper.findAll('button')
    await btns.find(b => b.text().includes('Crear'))?.trigger('click')

    expect(wrapper.emitted('create-project')).toBeTruthy()
  })
})
