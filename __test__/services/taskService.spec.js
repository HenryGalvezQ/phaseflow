import { describe, it, expect, vi } from 'vitest'
import * as taskService from '@/services/taskService'
import httpClient from '@/services/httpClient'

vi.mock('@/services/httpClient')

describe('taskService', () => {
  it('obtiene tareas por proyecto', async () => {
    httpClient.get.mockResolvedValue({ data: [{ id: 1 }] })
    const res = await taskService.getTasksByProjectId(10)
    expect(httpClient.get).toHaveBeenCalledWith('/api/v1/tasks/project/10')
    expect(res.length).toBe(1)
  })

  it('crea una tarea', async () => {
    const payload = { title: 'Tarea' }
    httpClient.post.mockResolvedValue({ data: { id: 99 } })

    const res = await taskService.createTask(payload)

    expect(httpClient.post).toHaveBeenCalledWith('/api/v1/tasks', payload)
    expect(res.id).toBe(99)
  })

  it('actualiza una tarea', async () => {
    httpClient.put.mockResolvedValue({ data: { id: 5 } })
    const res = await taskService.updateTask(5, { title: 'Nueva' })

    expect(httpClient.put).toHaveBeenCalledWith('/api/v1/tasks/5', { title: 'Nueva' })
    expect(res.id).toBe(5)
  })

  it('elimina una tarea', async () => {
    httpClient.delete.mockResolvedValue({})
    await taskService.deleteTask(3)
    expect(httpClient.delete).toHaveBeenCalledWith('/api/v1/tasks/3')
  })

  it('cambia el estado de una tarea', async () => {
    httpClient.patch.mockResolvedValue({ data: { status: 'DONE' } })
    const res = await taskService.changeTaskStatus(1, 3)

    expect(httpClient.patch).toHaveBeenCalledWith('/api/v1/tasks/1/status/3')
    expect(res.status).toBe('DONE')
  })
})
