import { mount } from '@vue/test-utils'
import ProjectRequestFilterBar from '@/components/project-request/ProjectRequestFilterBar.vue'

const mockRequests = [
  {
    id: 1,
    title: 'Proyecto IA',
    proposedTopic: 'IA',
    description: 'Desc',
    status: 'PENDIENTE',
    createdAt: '2024-01-01',
    user: { firstName: 'Juan', lastName: 'Perez' }
  },
  {
    id: 2,
    title: 'Sistema Web',
    proposedTopic: 'Web',
    description: 'Desc',
    status: 'APROBADO',
    createdAt: '2024-01-02',
    user: { firstName: 'Ana', lastName: 'Diaz' }
  }
]

describe('ProjectRequestFilterBar', () => {
  it('filtra por título', async () => {
    const wrapper = mount(ProjectRequestFilterBar, {
      props: { projectRequests: mockRequests }
    })

    await wrapper.find('input').setValue('IA')

    const emitted = wrapper.emitted('update-filtered-requests')
    expect(emitted).toBeTruthy()
    expect(emitted.at(-1)[0].length).toBe(1)
  })

  it('filtra por estado', async () => {
    const wrapper = mount(ProjectRequestFilterBar, {
      props: { projectRequests: mockRequests }
    })

    await wrapper.find('#status-APROBADO').setChecked()

    const emitted = wrapper.emitted('update-filtered-requests')
    expect(emitted.at(-1)[0][0].status).toBe('APROBADO')
  })
})
