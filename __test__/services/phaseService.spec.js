// tests/services/phaseService.spec.js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import httpClient from '@/services/httpClient'
import {
  createPhase,
  getPhasesByProjectId,
  getExpiredPhases,
  updatePhase,
  deletePhase,
  updatePhasePayment
} from '@/services/phaseService'

vi.mock('@/services/httpClient', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn()
  }
}))

describe('phaseService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('createPhase llama al endpoint correcto', async () => {
    httpClient.post.mockResolvedValue({ data: { id: 1 } })
    const payload = { name: 'Fase 1', projectId: 10 }

    const resp = await createPhase(payload)

    expect(httpClient.post).toHaveBeenCalledWith('/api/v1/phases', payload)
    expect(resp.id).toBe(1)
  })

  it('getPhasesByProjectId llama al endpoint del proyecto', async () => {
    httpClient.get.mockResolvedValue({ data: [{ id: 2 }] })

    const resp = await getPhasesByProjectId(10)

    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/phases/project/10')
    expect(resp[0].id).toBe(2)
  })

  it('getExpiredPhases obtiene fases expiradas', async () => {
    httpClient.get.mockResolvedValue({ data: [{ id: 3 }] })

    const resp = await getExpiredPhases()

    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/phases/expired')
    expect(resp[0].id).toBe(3)
  })

  it('updatePhase actualiza una fase', async () => {
    httpClient.put.mockResolvedValue({ data: { id: 4, name: 'Fase editada' } })
    const payload = { name: 'Fase editada' }

    const resp = await updatePhase(4, payload)

    expect(httpClient.put).toHaveBeenCalledWith('/api/v1/phases/4', payload)
    expect(resp.name).toBe('Fase editada')
  })

  it('deletePhase llama al endpoint delete', async () => {
    httpClient.delete.mockResolvedValue()

    await deletePhase(5)

    expect(httpClient.delete).toHaveBeenCalledWith('/api/v1/phases/5')
  })

  it('updatePhasePayment actualiza monto y estado de pago', async () => {
    httpClient.patch.mockResolvedValue({ data: { id: 6, paid: true } })

    const payload = { amount: 1500, paid: true }
    const resp = await updatePhasePayment(6, payload)

    expect(httpClient.patch).toHaveBeenCalledWith('/api/v1/phases/6/payment', payload)
    expect(resp.paid).toBe(true)
  })
})
