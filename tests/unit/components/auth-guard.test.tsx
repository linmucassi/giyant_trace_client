import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthGuard } from '@/components/auth-guard'
import { useAuthStore } from '@/store/auth'

const mockPush = vi.fn()
const mockReplace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}))

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({ user: null, token: null })
})

describe('AuthGuard', () => {
  it('renders nothing and redirects when unauthenticated', () => {
    const { container } = render(
      <AuthGuard><div>Protected</div></AuthGuard>
    )
    expect(container).toBeEmptyDOMElement()
    expect(mockReplace).toHaveBeenCalledWith('/login')
  })

  it('renders children when authenticated', () => {
    useAuthStore.setState({
      user: { id: '1', name: 'Test', email: 't@t.com', role: 'owner' },
      token: 'valid-token',
    })
    render(<AuthGuard><div>Protected Content</div></AuthGuard>)
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })
})
