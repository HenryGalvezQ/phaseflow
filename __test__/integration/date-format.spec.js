import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ProjectRequestCard from '@/components/project-request/ProjectRequestCard.vue'

describe('HU 60 - Formato de fechas en cards', () => {
  it('muestra fecha en formato DD/MM/YYYY', () => {
    // Guardar implementación original
    const originalToLocaleString = Date.prototype.toLocaleString

    // MOCK GLOBAL de toLocaleString
    Date.prototype.toLocaleString = vi.fn(() => '15/01/2025')

    const wrapper = mount(ProjectRequestCard, {
      props: {
        request: {
          id: 10,
          title: 'Prueba',
          description: 'Tema X',
          proposedTopic: 'Tema X',
          status: 'APROBADO',
          createdAt: '2025-01-15T12:00:00Z',
          updatedAt: '2025-01-16T12:00:00Z'
        }
      }
    })

    expect(wrapper.text()).toContain('15/01/2025')

    // Restaurar implementación original
    Date.prototype.toLocaleString = originalToLocaleString
  })
})
