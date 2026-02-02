import { describe, it, expect, vi } from 'vitest'
import httpClient from '@/services/httpClient'
import { createTaskPriority } from '@/services/taskPriorityService'

vi.mock('@/services/httpClient')

describe('taskPriorityService', () => {
  it('crea prioridad correctamente', async () => {
    httpClient.post.mockResolvedValue({ data: { id: 1 } })

    const result = await createTaskPriority({ name: 'Alta', level: 1 })

    expect(httpClient.post).toHaveBeenCalledWith('/api/v1/priorities', {
      name: 'Alta',
      level: 1
    })
    expect(result.id).toBe(1)
  })
})
