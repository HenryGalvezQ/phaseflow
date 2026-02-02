// tests/services/projectRequestService.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import httpClient from '@/services/httpClient'
import { useAuthStore } from '@/store/auth'
import {
  createProjectRequest,
  getAllProjectRequests,
  getProjectRequestsByClientId,
  changeRequestStatus
} from '@/services/projectRequestService'

vi.mock('@/services/httpClient', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn()
  }
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn()
}))

describe('projectRequestService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('createProjectRequest lanza error si no hay usuario autenticado', async () => {
    useAuthStore.mockReturnValue({ user: null, clientId: null })

    await expect(createProjectRequest({ title: 'X' })).rejects.toThrow('Usuario no autenticado')
  })

  it('createProjectRequest envía clientId del store', async () => {
    useAuthStore.mockReturnValue({
      user: { id: 1 },
      clientId: 99
    })

    httpClient.post.mockResolvedValue({ data: { id: 123 } })

    const data = { title: 'Solicitud prueba', description: 'desc' }
    const resp = await createProjectRequest(data)

    expect(httpClient.post).toHaveBeenCalledWith(
      '/api/v1/project-requests',
      expect.objectContaining({
        title: 'Solicitud prueba',
        clientId: 99
      })
    )
    expect(resp.id).toBe(123)
  })

  it('getAllProjectRequests solo permite ROLE_ADMIN', async () => {
    useAuthStore.mockReturnValue({
      user: { id: 1, role: 'ROLE_CLIENTE' }
    })

    await expect(getAllProjectRequests()).rejects.toThrow('Acceso no autorizado')

    useAuthStore.mockReturnValue({
      user: { id: 1, role: 'ROLE_ADMIN' }
    })
    httpClient.get.mockResolvedValue({ data: [] })

    const resp = await getAllProjectRequests()
    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/project-requests')
    expect(resp).toEqual([])
  })

  it('getProjectRequestsByClientId usa clientId del store', async () => {
    useAuthStore.mockReturnValue({
      user: { id: 1 },
      clientId: 50
    })
    httpClient.get.mockResolvedValue({ data: [{ id: 1 }] })

    const resp = await getProjectRequestsByClientId()
    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/project-requests/client/50')
    expect(resp).toEqual([{ id: 1 }])
  })

  it('changeRequestStatus solo permite ROLE_ADMIN', async () => {
    useAuthStore.mockReturnValue({
      user: { id: 2, role: 'ROLE_CLIENTE' }
    })

    await expect(changeRequestStatus(1, 'APROBADA')).rejects.toThrow('Acceso no autorizado')

    useAuthStore.mockReturnValue({
      user: { id: 2, role: 'ROLE_ADMIN' }
    })

    httpClient.patch.mockResolvedValue({ data: { id: 1, status: 'APROBADA' } })

    const resp = await changeRequestStatus(1, 'APROBADA')
    expect(httpClient.patch).toHaveBeenCalledWith(
      '/api/v1/project-requests/1/status',
      { status: 'APROBADA' }
    )
    expect(resp.status).toBe('APROBADA')
  })
})
