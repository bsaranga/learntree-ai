import { describe, it, expect, beforeEach, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { apiClient, ApiError } from '../client'
import { tokenStorage } from '@/lib/token-storage'

const API_BASE_URL = 'https://localhost:3001'

describe('apiClient', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('GET requests', () => {
    it('should make successful GET request', async () => {
      const result = await apiClient.get('/api/Authentication/user-info')

      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        userName: 'testuser',
        emailConfirmed: true,
      })
    })

    it('should include query parameters in GET request', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/test`, ({ request }) => {
          const url = new URL(request.url)
          const param1 = url.searchParams.get('param1')
          const param2 = url.searchParams.get('param2')

          return HttpResponse.json({ param1, param2 })
        })
      )

      const result = await apiClient.get('/api/test' as any, {
        param1: 'value1',
        param2: 'value2',
      } as any)

      expect(result).toEqual({ param1: 'value1', param2: 'value2' })
    })
  })

  describe('POST requests', () => {
    it('should make successful POST request with body', async () => {
      const result = await apiClient.post('/api/Authentication/login', {
        email: 'test@example.com',
        password: 'password123',
      })

      expect(result).toHaveProperty('accessToken')
      expect(result).toHaveProperty('refreshToken')
    })

    it('should handle POST request with no body', async () => {
      const result = await apiClient.post('/api/Authentication/logout')

      expect(result).toBeUndefined()
    })
  })

  describe('Error handling', () => {
    it('should throw ApiError for 400 Bad Request', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/register`, () => {
          return HttpResponse.json(
            {
              title: 'Validation failed',
              errors: { email: ['Email is required'] },
            },
            { status: 400 }
          )
        })
      )

      await expect(
        apiClient.post('/api/Authentication/register', {
          email: '',
          password: 'test',
          userName: 'test',
        })
      ).rejects.toThrow(ApiError)

      try {
        await apiClient.post('/api/Authentication/register', {
          email: '',
          password: 'test',
          userName: 'test',
        })
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(400)
        expect((error as ApiError).message).toBe('Validation failed')
        expect((error as ApiError).errors).toEqual({
          email: ['Email is required'],
        })
      }
    })

    it('should throw ApiError for 500 Internal Server Error', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return HttpResponse.json(
            { title: 'Internal Server Error' },
            { status: 500 }
          )
        })
      )

      await expect(
        apiClient.get('/api/Authentication/user-info')
      ).rejects.toThrow(ApiError)

      try {
        await apiClient.get('/api/Authentication/user-info')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(500)
        expect((error as ApiError).message).toBe('Internal Server Error')
      }
    })

    it('should handle network errors', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return HttpResponse.error()
        })
      )

      await expect(
        apiClient.get('/api/Authentication/user-info')
      ).rejects.toThrow(ApiError)

      try {
        await apiClient.get('/api/Authentication/user-info')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(0)
        expect((error as ApiError).message).toMatch(/Failed to fetch|Network error/)
      }
    })

    it('should handle non-JSON error responses', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return new HttpResponse('Plain text error', { status: 404 })
        })
      )

      await expect(
        apiClient.get('/api/Authentication/user-info')
      ).rejects.toThrow(ApiError)

      try {
        await apiClient.get('/api/Authentication/user-info')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(404)
      }
    })
  })

  describe('401 Unauthorized and token refresh', () => {
    it('should automatically refresh token on 401 and retry request', async () => {
      let callCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          callCount++
          if (callCount === 1) {
            // First call returns 401
            return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
          }
          // Second call (after refresh) succeeds
          return HttpResponse.json({
            id: 'test-user-id',
            email: 'test@example.com',
            userName: 'testuser',
            emailConfirmed: true,
          })
        })
      )

      const result = await apiClient.get('/api/Authentication/user-info')

      // Should have called the endpoint twice (initial + retry after refresh)
      expect(callCount).toBe(2)
      expect(result).toEqual({
        id: 'test-user-id',
        email: 'test@example.com',
        userName: 'testuser',
        emailConfirmed: true,
      })

      // Should have updated auth state
      expect(tokenStorage.isAuthenticated()).toBe(true)
      expect(tokenStorage.getLastRefresh()).toBeTruthy()
    })

    it('should throw error if token refresh fails', async () => {
      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.json({ title: 'Invalid refresh token' }, { status: 401 })
        })
      )

      await expect(
        apiClient.get('/api/Authentication/user-info')
      ).rejects.toThrow('Session expired, please login again')

      // Should have cleared auth state
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })

    it('should not attempt refresh for /refresh endpoint itself', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, () => {
          return HttpResponse.json({ title: 'Invalid refresh token' }, { status: 401 })
        })
      )

      await expect(
        apiClient.post('/api/Authentication/refresh')
      ).rejects.toThrow(ApiError)

      // Should not have attempted to refresh (would cause infinite loop)
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })

    it('should queue multiple requests during token refresh', async () => {
      let userInfoCallCount = 0
      let refreshCallCount = 0

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, () => {
          userInfoCallCount++
          if (userInfoCallCount <= 3) {
            // First 3 calls return 401
            return HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
          }
          // Subsequent calls succeed
          return HttpResponse.json({
            id: 'test-user-id',
            email: 'test@example.com',
            userName: 'testuser',
            emailConfirmed: true,
          })
        }),
        http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
          refreshCallCount++
          // Simulate slow refresh
          await new Promise((resolve) => setTimeout(resolve, 100))
          return HttpResponse.json({
            accessToken: 'new-token',
            refreshToken: 'new-refresh-token',
            expiresAt: new Date(Date.now() + 3600000).toISOString(),
          })
        })
      )

      // Make 3 simultaneous requests
      const results = await Promise.all([
        apiClient.get('/api/Authentication/user-info'),
        apiClient.get('/api/Authentication/user-info'),
        apiClient.get('/api/Authentication/user-info'),
      ])

      // All requests should succeed
      expect(results).toHaveLength(3)
      results.forEach((result) => {
        expect(result).toHaveProperty('id')
        expect(result).toHaveProperty('email')
      })

      // Should have only refreshed once
      expect(refreshCallCount).toBe(1)
    })
  })

  describe('Empty responses', () => {
    it('should handle 204 No Content responses', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/test-no-content`, () => {
          return new HttpResponse(null, { status: 204 })
        })
      )

      const result = await apiClient.post('/api/test-no-content' as any)
      expect(result).toBeUndefined()
    })

    it('should handle responses with content-length 0', async () => {
      server.use(
        http.post(`${API_BASE_URL}/api/test-empty`, () => {
          return new HttpResponse(null, {
            status: 200,
            headers: { 'content-length': '0' },
          })
        })
      )

      const result = await apiClient.post('/api/test-empty' as any)
      expect(result).toBeUndefined()
    })
  })

  describe('Request configuration', () => {
    it('should include credentials in all requests', async () => {
      let capturedRequest: Request | null = null

      server.use(
        http.get(`${API_BASE_URL}/api/Authentication/user-info`, ({ request }) => {
          capturedRequest = request
          return HttpResponse.json({
            id: 'test-user-id',
            email: 'test@example.com',
            userName: 'testuser',
            emailConfirmed: true,
          })
        })
      )

      await apiClient.get('/api/Authentication/user-info')

      expect(capturedRequest).toBeTruthy()
      expect(capturedRequest!.credentials).toBe('include')
    })

    it('should set Content-Type header to application/json', async () => {
      let capturedHeaders: Headers | null = null

      server.use(
        http.post(`${API_BASE_URL}/api/Authentication/login`, ({ request }) => {
          capturedHeaders = request.headers
          return HttpResponse.json({
            accessToken: 'token',
            refreshToken: 'refresh',
            expiresAt: new Date().toISOString(),
          })
        })
      )

      await apiClient.post('/api/Authentication/login', {
        email: 'test@example.com',
        password: 'password',
      })

      expect(capturedHeaders).toBeTruthy()
      expect(capturedHeaders!.get('content-type')).toBe('application/json')
    })
  })
})
