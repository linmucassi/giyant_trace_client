import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PublicTrackingView } from '@/components/tracking/public-tracking-view'

vi.mock('@/lib/api', () => ({
  publicApi: {
    get: vi.fn().mockResolvedValue({ data: { data: null } }),
    post: vi.fn(),
  },
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>
}

describe('PublicTrackingView', () => {
  it('shows loading state initially', () => {
    render(<PublicTrackingView token="test-token" />, { wrapper })
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })
})
