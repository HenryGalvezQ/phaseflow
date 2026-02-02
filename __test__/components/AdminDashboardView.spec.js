// __test__/components/AdminDashboardView.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import AdminDashboardView from '@/views/AdminDashboardView.vue'

// Mock del dashboard service
vi.mock('@/services/dashboardService', () => ({
  getAdminProjectSummary: vi.fn(),
  getAdminTaskSummary: vi.fn(),
}))

// Mock auth store
vi.mock('@/store/auth', () => ({
  useAuthStore: () => ({
    initializeAuth: vi.fn(),
  }),
}))

// Mock notifications
vi.mock('@/store/notifications', () => ({
  useNotificationStore: () => ({
    show: vi.fn(),
  }),
}))

// Mocks reales
import { getAdminProjectSummary, getAdminTaskSummary } from '@/services/dashboardService'

beforeEach(() => {
  vi.clearAllMocks()

  // Respuestas simuladas mínimas
  getAdminProjectSummary.mockResolvedValue({
    totalProjects: 5,
    onTimeProjects: 2,
    atRiskProjects: 1,
    delayedProjects: 1,
    completedProjects: 1,
  })

	  getAdminTaskSummary.mockResolvedValue({
	  tasks: {
		total: 10,
		assigned: 8,
		overdue: 2,
	  },
	  team: {
		collaborators: 3,
		efficiency: 85.5, // ← evita el unhandled error
	  },
	})
})

describe('AdminDashboardView', () => {
  it('monta correctamente y carga los datos simulados', async () => {
    const wrapper = mount(AdminDashboardView, {
      global: {
        stubs: {
          AppLayout: { template: '<div><slot /></div>' },
          SideBar: { template: '<aside></aside>' },
          StatCard: { template: '<div class="stat-card" @click="$emit(\'click\')">Card</div>' },
          ProjectDetailedStatusTable: { template: '<div></div>' },
          OverdueTasksTable: { template: '<div></div>' },
          TeamWorkloadTable: { template: '<div></div>' },
          RouterLink: { template: '<a><slot /></a>' }
        }
      }
    })

    await flushPromises()

    // Verifica que los servicios fueron llamados
    expect(getAdminProjectSummary).toHaveBeenCalled()
    expect(getAdminTaskSummary).toHaveBeenCalled()

    // Verifica que el componente existe y renderiza
    expect(wrapper.exists()).toBe(true)

    // Verifica que al menos existe una stat card
    const cards = wrapper.findAll('.stat-card')
    expect(cards.length).toBeGreaterThan(0)

    // Simula un clic en la primera tarjeta (solo para demostrar interacción)
    await cards[0].trigger('click')

    // No revisamos UI, solo que la vista no revienta
    expect(wrapper.exists()).toBe(true)
  })
})
