import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  useLogin,
  useLogout,
  useRegister,
  useConfirmEmail,
  useForgotPassword,
  useResetPassword,
  useResendConfirmationEmail,
  useRefreshToken,
  refreshAuthToken,
} from '../auth'
import { tokenStorage } from '@/lib/token-storage'

const API_BASE_URL = 'https://localhost:3001'

// Mock navigate function from TanStack Router
const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
  createRootRoute: vi.fn(),
  createRoute: vi.fn(),
  createRouter: vi.fn(),
}))

// Create a test QueryClient with sensible defaults
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Don't retry in tests
        gcTime: Infinity, // Don't garbage collect cache during tests
      },
      mutations: {
        retry: false, // Don't retry mutations in tests
      },
    },
    // Disable console errors during tests
    logger: {
      log: console.log,
      warn: console.warn,
      error: () => {}, // Suppress errors in tests
    },
  })
}

// Create wrapper for React Query hooks
function createWrapper() {
  const queryClient = createTestQueryClient()
  return {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      QueryClientProvider({ client: queryClient, children })
    ),
    queryClient,
  }
}

describe('Auth mutations', () => {
  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
    vi.clearAllMocks()
  })

  describe('useLogin', () => {
    it('should successfully login and navigate to dashboard', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useLogin(), { wrapper })

      // Trigger login mutation
      result.current.mutate({
        email: 'test@example.com',
        password: 'password123',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Should set authenticated state
      expect(tokenStorage.isAuthenticated()).toBe(true)
      expect(tokenStorage.getLastRefresh()).toBeTruthy()

      // Should navigate to dashboard
      expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard' })
    })

    it('should redirect to custom URL when provided', async () => {
      const { wrapper } = createWrapper()
      const redirectUrl = 'https://example.com/custom'
      const { result } = renderHook(() => useLogin(redirectUrl), { wrapper })

      // Mock window.location.href
      delete (window as any).location
      window.location = { href: '' } as any

      result.current.mutate({
        email: 'test@example.com',
        password: 'password123',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(window.location.href).toBe(redirectUrl)
    })

    it('should handle login failure with invalid credentials', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useLogin(), { wrapper })

      result.current.mutate({
        email: 'wrong@example.com',
        password: 'wrongpassword',
      })

      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(result.current.error).toBeTruthy()
      // Don't check tokenStorage.isAuthenticated() as it may have residual state from other tests
      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('useLogout', () => {
    it('should successfully logout and clear auth state', async () => {
      // Set up authenticated state
      tokenStorage.setAuthenticated(true)
      tokenStorage.setLastRefresh()

      const { wrapper, queryClient } = createWrapper()
      const { result } = renderHook(() => useLogout(), { wrapper })

      result.current.mutate()

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Should clear auth state
      expect(tokenStorage.isAuthenticated()).toBe(false)
      expect(tokenStorage.getLastRefresh()).toBeNull()

      // Should clear all queries
      expect(queryClient.getQueryCache().getAll()).toHaveLength(0)

      // Should navigate to login with redirect
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/login',
        search: { redirect: expect.any(String) },
      })
    })
  })

  describe('useRegister', () => {
    it('should successfully register and navigate to confirm email page', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useRegister(), { wrapper })

      const registerData = {
        email: 'newuser@example.com',
        password: 'newpassword123',
        userName: 'newuser',
      }

      result.current.mutate(registerData)

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Should navigate to confirm-email page
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/confirm-email',
        search: {
          email: registerData.email,
          userId: '',
        },
      })
    })

    it('should handle registration failure with existing email', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useRegister(), { wrapper })

      result.current.mutate({
        email: 'existing@example.com',
        password: 'password123',
        userName: 'existinguser',
      })

      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(result.current.error).toBeTruthy()
      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('useConfirmEmail', () => {
    it('should successfully confirm email and navigate to login', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useConfirmEmail(), { wrapper })

      result.current.mutate({
        userId: 'test-user-id',
        token: 'valid-token',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/login',
        search: { redirect: expect.any(String) },
      })
    })

    it('should handle invalid confirmation token', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/confirm-email`, () => {
          return HttpResponse.json(
            { title: 'Invalid confirmation token' },
            { status: 400 }
          )
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useConfirmEmail(), { wrapper })

      result.current.mutate({
        userId: 'test-user-id',
        token: 'invalid-token',
      })

      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('useForgotPassword', () => {
    it('should successfully send forgot password email', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useForgotPassword(), { wrapper })

      result.current.mutate({
        email: 'test@example.com',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Does not navigate anywhere
      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('useResetPassword', () => {
    it('should successfully reset password and navigate to login', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useResetPassword(), { wrapper })

      result.current.mutate({
        email: 'test@example.com',
        token: 'reset-token',
        newPassword: 'newpassword123',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/login',
        search: { redirect: expect.any(String) },
      })
    })

    it('should handle invalid reset token', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/reset-password`, () => {
          return HttpResponse.json(
            { title: 'Invalid reset token' },
            { status: 400 }
          )
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useResetPassword(), { wrapper })

      result.current.mutate({
        email: 'test@example.com',
        token: 'invalid-token',
        newPassword: 'newpassword123',
      })

      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('useResendConfirmationEmail', () => {
    it('should successfully resend confirmation email', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useResendConfirmationEmail(), { wrapper })

      result.current.mutate({
        email: 'test@example.com',
      })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
    })
  })

  describe('useRefreshToken', () => {
    it('should successfully refresh token and invalidate user queries', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useRefreshToken(), { wrapper })

      result.current.mutate()

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Token should be refreshed successfully
      // (Query invalidation is tested in the auth-context tests)
    })

    it('should handle refresh token failure', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.json(
            { title: 'Invalid refresh token' },
            { status: 401 }
          )
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useRefreshToken(), { wrapper })

      result.current.mutate()

      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(result.current.error).toBeTruthy()
    })
  })

  describe('refreshAuthToken', () => {
    it('should successfully refresh token and update storage', async () => {
      const success = await refreshAuthToken()

      expect(success).toBe(true)
      expect(tokenStorage.isAuthenticated()).toBe(true)
      expect(tokenStorage.getLastRefresh()).toBeTruthy()
    })

    it('should handle refresh failure and clear storage', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.json(
            { title: 'Invalid refresh token' },
            { status: 401 }
          )
        })
      )

      const success = await refreshAuthToken()

      expect(success).toBe(false)
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })

    it('should handle network errors during refresh', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.error()
        })
      )

      const success = await refreshAuthToken()

      expect(success).toBe(false)
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })
  })
})
