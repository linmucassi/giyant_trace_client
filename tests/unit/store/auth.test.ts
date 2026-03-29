import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '@/store/auth'

beforeEach(() => {
  useAuthStore.setState({ user: null, token: null })
})

describe('useAuthStore', () => {
  it('starts with no user or token', () => {
    const { user, token } = useAuthStore.getState()
    expect(user).toBeNull()
    expect(token).toBeNull()
  })

  it('setAuth stores user and token', () => {
    const mockUser = { id: '1', name: 'Thabo', email: 'thabo@test.com', role: 'owner' }
    useAuthStore.getState().setAuth(mockUser, 'token-abc')
    const { user, token } = useAuthStore.getState()
    expect(user).toEqual(mockUser)
    expect(token).toBe('token-abc')
  })

  it('logout clears user and token', () => {
    useAuthStore.setState({ user: { id: '1', name: 'T', email: 'e@e.com', role: 'owner' }, token: 'abc' })
    useAuthStore.getState().logout()
    const { user, token } = useAuthStore.getState()
    expect(user).toBeNull()
    expect(token).toBeNull()
  })
})
