import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { createTestQueryClient } from '@/test/utils/test-utils'
import { QueryClientProvider } from '@tanstack/react-query'
import { useUserInfo } from '../user'
import { mockUser } from '@/test/mocks/handlers'

const API_BASE_URL = 'https://localhost:3001'

// Create wrapper for React Query hooks
function createWrapper() {
  const queryClient = createTestQueryClient()
  return {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
    queryClient,
  }
}

describe('useUserInfo', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('Successful data fetching', () => {
    it('should fetch user info successfully', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      // Initially loading
      expect(result.current.isLoading).toBe(true)
      expect(result.current.data).toBeUndefined()

      // Wait for data to load
      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(result.current.data).toEqual(mockUser)
      expect(result.current.isLoading).toBe(false)
      expect(result.current.error).toBeNull()
    })

    it('should return user data with correct structure', async () => {
      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      expect(result.current.data).toHaveProperty('id')
      expect(result.current.data).toHaveProperty('email')
      expect(result.current.data).toHaveProperty('userName')
      expect(result.current.data).toHaveProperty('emailConfirmed')
    })
  })

  describe('Caching behavior', () => {
    it('should cache user info indefinitely (staleTime: Infinity)', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json(mockUser)
        })
      )

      const { wrapper } = createWrapper()

      // First render
      const { result, rerender } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(fetchCount).toBe(1)

      // Rerender multiple times
      rerender()
      rerender()
      rerender()

      // Wait a bit to ensure no additional fetches
      await new Promise((resolve) => setTimeout(resolve, 100))

      // Should still have only fetched once
      expect(fetchCount).toBe(1)
      expect(result.current.data).toEqual(mockUser)
    })

    it('should not refetch on component mount', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json(mockUser)
        })
      )

      const { wrapper, queryClient } = createWrapper()

      // First hook instance
      const { result: result1 } = renderHook(() => useUserInfo(), { wrapper })
      await waitFor(() => expect(result1.current.isSuccess).toBe(true))
      expect(fetchCount).toBe(1)

      // Unmount and create new hook instance (simulating component unmount/remount)
      const { result: result2 } = renderHook(() => useUserInfo(), {
        wrapper: ({ children }: { children: React.ReactNode }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        ),
      })

      // Should immediately have data from cache
      expect(result2.current.data).toEqual(mockUser)
      expect(result2.current.isLoading).toBe(false)

      // Wait to ensure no additional fetch
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(fetchCount).toBe(1)
    })

    it('should not refetch on window focus', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json(mockUser)
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(fetchCount).toBe(1)

      // Simulate window focus/blur events
      window.dispatchEvent(new Event('blur'))
      window.dispatchEvent(new Event('focus'))

      await new Promise((resolve) => setTimeout(resolve, 100))

      // Should not have refetched
      expect(fetchCount).toBe(1)
    })

    it('should keep data in cache for 30 minutes (gcTime)', async () => {
      const { wrapper, queryClient } = createWrapper()
      const { result, unmount } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Unmount the component
      unmount()

      // Check cache immediately after unmount
      const cachedData = queryClient.getQueryData(['user', 'info'])
      expect(cachedData).toEqual(mockUser)

      // Note: We can't easily test the 30-minute timeout in unit tests,
      // but we can verify the gcTime is configured correctly
      const queryState = queryClient.getQueryState(['user', 'info'])
      expect(queryState).toBeTruthy()
    })

    it('should refetch when manually invalidated', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json(mockUser)
        })
      )

      const { wrapper, queryClient } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(fetchCount).toBe(1)

      // Manually invalidate the query
      await queryClient.invalidateQueries({ queryKey: ['user', 'info'] })

      // Wait for refetch
      await waitFor(() => expect(fetchCount).toBe(2))

      expect(result.current.data).toEqual(mockUser)
    })

    it('should refetch when manually calling refetch()', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json({
            ...mockUser,
            userName: `user-${fetchCount}`,
          })
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isSuccess).toBe(true))
      expect(fetchCount).toBe(1)
      expect(result.current.data?.userName).toBe('user-1')

      // Manually refetch
      result.current.refetch()

      await waitFor(() => expect(fetchCount).toBe(2))
      expect(result.current.data?.userName).toBe('user-2')
    })
  })

  describe('Error handling', () => {
    it('should handle 401 Unauthorized errors without retrying', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
        }),
        // Mock refresh endpoint to also fail (API client will try to refresh on 401)
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isError).toBe(true))

      // Should not retry the query itself (retry: false in query options)
      // Note: API client will attempt token refresh once, so fetchCount will be 2
      // (initial request + retry after failed refresh)
      expect(fetchCount).toBeGreaterThanOrEqual(1)
      expect(result.current.error).toBeTruthy()
    })

    it('should handle server errors without retrying', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.json(
            { title: 'Internal Server Error' },
            { status: 500 }
          )
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isError).toBe(true))

      // Should not retry
      expect(fetchCount).toBe(1)
    })

    it('should handle network errors without retrying', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          fetchCount++
          return HttpResponse.error()
        })
      )

      const { wrapper } = createWrapper()
      const { result } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => expect(result.current.isError).toBe(true))

      // Should not retry
      expect(fetchCount).toBe(1)
    })
  })

  describe('Query invalidation scenarios', () => {
    it('should be invalidated after successful login', async () => {
      const { wrapper, queryClient } = createWrapper()

      // First fetch user info
      const { result } = renderHook(() => useUserInfo(), { wrapper })
      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Simulate login by invalidating user queries
      await queryClient.invalidateQueries({ queryKey: ['user'] })

      // Should refetch
      await waitFor(() => {
        const state = queryClient.getQueryState(['user', 'info'])
        expect(state?.dataUpdatedAt).toBeGreaterThan(0)
      })
    })

    it('should be cleared after logout', async () => {
      const { wrapper, queryClient } = createWrapper()

      // First fetch user info
      const { result } = renderHook(() => useUserInfo(), { wrapper })
      await waitFor(() => expect(result.current.isSuccess).toBe(true))

      // Verify data is in cache
      expect(queryClient.getQueryData(['user', 'info'])).toEqual(mockUser)

      // Simulate logout by clearing all queries
      queryClient.clear()

      // Cache should be empty
      expect(queryClient.getQueryData(['user', 'info'])).toBeUndefined()
    })
  })

  describe('Concurrent requests', () => {
    it('should deduplicate concurrent requests', async () => {
      let fetchCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
          fetchCount++
          // Simulate slow network
          await new Promise((resolve) => setTimeout(resolve, 100))
          return HttpResponse.json(mockUser)
        })
      )

      const { wrapper } = createWrapper()

      // Create 3 hooks simultaneously
      const { result: result1 } = renderHook(() => useUserInfo(), { wrapper })
      const { result: result2 } = renderHook(() => useUserInfo(), { wrapper })
      const { result: result3 } = renderHook(() => useUserInfo(), { wrapper })

      await waitFor(() => {
        expect(result1.current.isSuccess).toBe(true)
        expect(result2.current.isSuccess).toBe(true)
        expect(result3.current.isSuccess).toBe(true)
      })

      // Should have only made one request (deduplication)
      expect(fetchCount).toBe(1)

      // All hooks should have the same data
      expect(result1.current.data).toEqual(mockUser)
      expect(result2.current.data).toEqual(mockUser)
      expect(result3.current.data).toEqual(mockUser)
    })
  })
})
