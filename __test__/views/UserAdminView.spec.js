// __test__/components/UserAdminView.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import UserAdminView from '@/views/UserAdminView.vue'

// Mock servicios
vi.mock('@/services/clientService', () => ({
  getAllClients: vi.fn(),
}))

vi.mock('@/services/userService', () => ({
  getUsers: vi.fn(),
  deleteUser: vi.fn().mockResolvedValue({}),
}))

// Mock store de auth para evitar Pinia real
vi.mock('@/store/auth', () => ({
  useAuthStore: () => ({
    initializeAuth: vi.fn(),
  }),
}))

// Mock store de notificaciones
vi.mock('@/store/notifications', () => ({
  useNotificationStore: () => ({
    show: vi.fn(),
  }),
}))

// Stubs de layout y componentes hijos
const AppLayoutStub = {
  template: `<div class="app-layout"><slot /></div>`,
}

const SideBarStub = {
  template: `<aside class="sidebar-stub"></aside>`,
}

const CreateUserFormStub = {
  template: `<div class="create-user-form-stub"></div>`,
  props: ['visible'],
}

const UserProfileModalStub = {
  template: `<div class="user-profile-modal-stub"></div>`,
  props: ['userId', 'clientId'],
}

import { getAllClients } from '@/services/clientService'
import { getUsers } from '@/services/userService'

beforeEach(() => {
  vi.clearAllMocks()

  getAllClients.mockResolvedValue([
    {
      id: 100,
      phone: '999999999',
      user: { id: 1 },
    },
    {
      id: 101,
      phone: '888888888',
      user: { id: 2 },
    },
  ])

  getUsers.mockResolvedValue({
    content: [
      {
        id: 1,
        firstName: 'Admin',
        lastName: 'Uno',
        email: 'admin@test.com',
        roleName: 'Administrador',
        active: true,
      },
      {
        id: 2,
        firstName: 'Cliente',
        lastName: 'Dos',
        email: 'cliente@test.com',
        roleName: 'Cliente',
        active: true,
      },
      {
        id: 3,
        firstName: 'Colab',
        lastName: 'Tres',
        email: 'colab@test.com',
        roleName: 'Colaborador',
        active: false,
      },
    ],
  })
})

const factory = () =>
  mount(UserAdminView, {
    global: {
      stubs: {
        AppLayout: AppLayoutStub,
        SideBar: SideBarStub,
        CreateUserForm: CreateUserFormStub,
        UserProfileModal: UserProfileModalStub,
        RouterLink: {
          template: '<a><slot /></a>',
        },
      },
    },
  })

describe('UserAdminView', () => {
  it('muestra usuarios y permite filtrar por rol', async () => {
    const wrapper = factory()
    await flushPromises()

    let rows = wrapper.findAll('tbody tr')
    expect(rows.length).toBeGreaterThanOrEqual(3)

    // Botón "Ver Clientes" (buscamos por texto, sin depender de clases exactas)
    const btns = wrapper.findAll('button')
    const clientesBtn = btns.find(b => b.text().includes('Ver Clientes'))
    expect(clientesBtn).toBeTruthy()

    await clientesBtn.trigger('click')
    await flushPromises()

    rows = wrapper.findAll('tbody tr')
    // Después de filtrar por rol "Cliente" solo debería quedar el correo del cliente
    expect(rows.length).toBeGreaterThanOrEqual(1)
    expect(rows[0].text()).toContain('cliente@test.com')
  })

  it('filtra por término de búsqueda', async () => {
    const wrapper = factory()
    await flushPromises()

    // Buscamos un input cuyo placeholder contenga "Buscar"
    const searchInput = wrapper.find('input[placeholder*="Buscar"]')
    expect(searchInput.exists()).toBe(true)

    await searchInput.setValue('Colab')
    await searchInput.trigger('input')
    await flushPromises()

    const rows = wrapper.findAll('tbody tr')
    expect(rows.length).toBeGreaterThanOrEqual(1)
    // Debería quedar visible el colaborador
    const texts = rows.map(r => r.text())
    const hasColab = texts.some(t => t.includes('colab@test.com'))
    expect(hasColab).toBe(true)
  })
})
