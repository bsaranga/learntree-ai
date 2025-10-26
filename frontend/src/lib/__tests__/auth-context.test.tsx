import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from '../auth-context'
import { tokenStorage } from '../token-storage'
import { mockUser } from '@/test/mocks/handlers'

const API_BASE_URL = 'https://localhost:3001'

// Mock navigate function from TanStack Router
const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

// Test component that uses the auth context
function TestComponent() {
  const auth = useAuth()

  return (
    <div>
      <div data-testid="loading">{auth.isLoading ? 'Loading' : 'Not Loading'}</div>
      <div data-testid="authenticated">
        {auth.isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
      </div>
      <div data-testid="user-email">{auth.user?.email || 'No User'}</div>
      <div data-testid="user-name">{auth.user?.userName || 'No Name'}</div>
      <button onClick={() => auth.logout()} data-testid="logout-button">
        Logout
      </button>
      <button onClick={() => auth.refetch()} data-testid="refetch-button">
        Refetch
      </button>
    </div>
  )
}

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
      mutations: {
        retry: false,
      },
    },
    logger: {
      log: console.log,
      warn: console.warn,
      error: () => {},
    },
  })
}

function renderWithProviders() {
  const queryClient = createTestQueryClient()

  const result = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    </QueryClientProvider>
  )

  return { ...result, queryClient }
}

describe('AuthProvider and useAuth', () => {
  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
    vi.clearAllTimers()
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  describe('Initial state', () => {
    it('should start with loading state', () => {
      renderWithProviders()

      expect(screen.getByTestId('loading')).toHaveTextContent('Loading')
      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
    })

    it('should fetch user info on mount', async () => {
      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      expect(screen.getByTestId('user-email')).toHaveTextContent(mockUser.email)
      expect(screen.getByTestId('user-name')).toHaveTextContent(mockUser.userName)
    })
  })

  describe('Authentication state', () => {
    it('should show authenticated state when user is logged in', async () => {
      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      const auth = screen.getByTestId('authenticated')
      expect(auth).toHaveTextContent('Authenticated')
    })

    it('should show unauthenticated state when user fetch fails', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
        })
      )

      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading')
      })

      expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated')
      expect(screen.getByTestId('user-email')).toHaveTextContent('No User')
    })

    it('should provide user data when authenticated', async () => {
      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent(mockUser.email)
      })

      expect(screen.getByTestId('user-name')).toHaveTextContent(mockUser.userName)
    })

    it('should provide null user when not authenticated', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
        })
      )

      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('No User')
      })
    })
  })

  describe('logout functionality', () => {
    it('should handle logout correctly', async () => {
      // Set up authenticated state and last refresh to prevent auto-refresh during test
      tokenStorage.setAuthenticated(true)
      tokenStorage.setLastRefresh() // Set to now to prevent auto-refresh

      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Click logout button
      const logoutButton = screen.getByTestId('logout-button')
      logoutButton.click()

      // Should clear auth state
      await waitFor(() => {
        expect(tokenStorage.isAuthenticated()).toBe(false)
      })

      // Should navigate to login
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith({
          to: '/login',
          search: { redirect: expect.any(String) },
        })
      })
    })
  })

  describe('refetch functionality', () => {
    it('should refetch user info when refetch is called', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json({
            ...mockUser,
            email: `user-${fetchCount}@example.com`,
          })
        })
      )

      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('user-1@example.com')
      })

      expect(fetchCount).toBe(1)

      // Click refetch button
      const refetchButton = screen.getByTestId('refetch-button')
      refetchButton.click()

      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('user-2@example.com')
      })

      expect(fetchCount).toBe(2)
    })
  })

  describe('automatic token refresh', () => {
    it('should trigger token refresh when needed', async () => {
      // Set last refresh to 11 minutes ago (should trigger refresh)
      const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000)
      localStorage.setItem('last_token_refresh', elevenMinutesAgo.toISOString())
      tokenStorage.setAuthenticated(true)

      let refreshCallCount = 0
      let userInfoCallCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
          userInfoCallCount++
          return HttpResponse.json(mockUser)
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
          refreshCallCount++
          return HttpResponse.json({
            accessToken: 'new-token',
            refreshToken: 'new-refresh',
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
          })
        })
      )

      renderWithProviders()

      // Wait for component to be ready and refresh to trigger
      await waitFor(() => {
        expect(refreshCallCount).toBeGreaterThan(0)
      }, { timeout: 2000 })

      expect(refreshCallCount).toBe(1)
      // User info should be invalidated and refetched after refresh
      expect(userInfoCallCount).toBeGreaterThanOrEqual(1)
    })

    it('should not refresh token if not needed', async () => {
      // Set last refresh to 5 minutes ago (should not trigger refresh)
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
      localStorage.setItem('last_token_refresh', fiveMinutesAgo.toISOString())
      tokenStorage.setAuthenticated(true)

      let refreshCallCount = 0
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
          return HttpResponse.json(mockUser)
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
          refreshCallCount++
          return HttpResponse.json({
            accessToken: 'new-token',
            refreshToken: 'new-refresh',
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
          })
        })
      )

      renderWithProviders()

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Wait a bit to ensure no refresh happens
      await new Promise(resolve => setTimeout(resolve, 200))

      // Should not have attempted refresh
      expect(refreshCallCount).toBe(0)
    })

    it('should handle token refresh failure gracefully', async () => {
      // Set last refresh to 11 minutes ago
      const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000)
      localStorage.setItem('last_token_refresh', elevenMinutesAgo.toISOString())
      tokenStorage.setAuthenticated(true)

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
          return HttpResponse.json(mockUser)
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
          return HttpResponse.json(
            { title: 'Invalid refresh token' },
            { status: 401 }
          )
        })
      )

      renderWithProviders()

      // Wait for refresh failure and token cleanup
      await waitFor(() => {
        expect(tokenStorage.isAuthenticated()).toBe(false)
      }, { timeout: 2000 })
    })
  })

  describe('useAuth error handling', () => {
    it('should throw error when used outside AuthProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        render(<TestComponent />)
      }).toThrow('useAuth must be used within an AuthProvider')

      consoleSpy.mockRestore()
    })
  })

  describe('cache invalidation after token refresh', () => {
    it('should invalidate user info cache after successful token refresh', async () => {
      // Set last refresh to 11 minutes ago
      const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000)
      localStorage.setItem('last_token_refresh', elevenMinutesAgo.toISOString())
      tokenStorage.setAuthenticated(true)

      let userInfoCallCount = 0
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
          userInfoCallCount++
          return HttpResponse.json({
            ...mockUser,
            email: `user-${userInfoCallCount}@example.com`,
          })
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
          return HttpResponse.json({
            accessToken: 'new-token',
            refreshToken: 'new-refresh',
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
          })
        })
      )

      renderWithProviders()

      // Wait for initial user info fetch
      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated')
      })

      // Verify first fetch
      await waitFor(() => {
        expect(screen.getByTestId('user-email')).toHaveTextContent('user-1@example.com')
      })

      // Wait for token refresh and cache invalidation
      await waitFor(() => {
        const email = screen.getByTestId('user-email').textContent
        expect(email).toBe('user-2@example.com')
      }, { timeout: 3000 })

      // Should have fetched user info again after refresh
      expect(userInfoCallCount).toBe(2)
    })
  })
})
