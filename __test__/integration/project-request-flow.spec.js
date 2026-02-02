import { mount } from '@vue/test-utils'
import ProjectRequestTable from '@/components/project-request/ProjectRequestTable.vue'
import { createTestingPinia } from '@pinia/testing'

describe('Integración – Flujo solicitudes', () => {
  it('se monta correctamente como ADMIN', () => {
    const wrapper = mount(ProjectRequestTable, {
      global: {
        plugins: [
          createTestingPinia({
            initialState: {
              auth: {
                user: { role: 'ROLE_ADMIN' }
              }
            }
          })
        ]
      }
    })

    expect(wrapper.exists()).toBe(true)
  })
})
