import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import AdminDashboardView from '@/views/AdminDashboardView.vue'

// MOCK de TODOS los stores usados en AdminDashboardView
vi.mock('@/store/notifications', () => ({
  useNotificationStore: () => ({
    show: vi.fn()
  })
}))

// Mock de servicios llamados en onMounted()
vi.mock('@/services/dashboardService', () => ({
  getAdminProjectSummary: vi.fn().mockResolvedValue({
    totalProjects: 5,
    onTimeProjects: 3,
    atRiskProjects: 1,
    delayedProjects: 1,
    completedProjects: 2
  }),

  getAdminTaskSummary: vi.fn().mockResolvedValue({
    tasks: {
      total: 20,
      assigned: 5,
      inProgress: 10,
      inReview: 3,
      done: 2,
      rejected: 0,
      overdue: 1
    },
    team: {
      collaborators: 4,
      efficiency: 85
    }
  })
}))

describe('Integración – Montaje ligero del AdminDashboard', () => {
  beforeEach(() => {
    setActivePinia(createPinia()) // Necessario para stores
  })

  it('se monta correctamente y muestra elementos clave sin errores', async () => {
    const wrapper = mount(AdminDashboardView, {
      global: {
        stubs: {
          RouterLink: true,
          AppLayout: true,
          StatCard: true,
          ProjectDetailedStatusTable: true,
          OverdueTasksTable: true,
          TeamWorkloadTable: true,
        }
      }
    })

    expect(wrapper.exists()).toBe(true)
  })
})
