import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/store/auth'
import * as authService from '@/services/authService'

vi.mock('@/services/authService')
vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('login exitoso setea token y usuario', async () => {
    authService.login.mockResolvedValue({
      data: {
        token:
          'eyJhbGciOiJIUzI1NiJ9.' +
          btoa(JSON.stringify({ userId: 1, username: 'admin', roles: [{ authority: 'ROLE_ADMIN' }] })) +
          '.sig'
      }
    })

    const store = useAuthStore()
    await store.login('a@a.com', '123')

    expect(store.user.role).toBe('ROLE_ADMIN')
    expect(store.token).toBeTruthy()
  })

  it('logout limpia estado', () => {
    const store = useAuthStore()
    store.logout()

    expect(store.token).toBe('')
    expect(store.user.id).toBe(null)
  })
})
