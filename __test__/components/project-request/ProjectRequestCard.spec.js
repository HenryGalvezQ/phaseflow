import { mount } from '@vue/test-utils'
import ProjectRequestCard from '@/components/project-request/ProjectRequestCard.vue'

describe('ProjectRequestCard', () => {
  it('renderiza datos de la solicitud', () => {
    const wrapper = mount(ProjectRequestCard, {
      props: {
        request: {
          id: 1,
          title: 'Proyecto',
          description: 'Desc',
          proposedTopic: 'Tema',
          status: 'PENDIENTE',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    })

    expect(wrapper.text()).toContain('Proyecto')
    expect(wrapper.text()).toContain('PENDIENTE')
  })
})
