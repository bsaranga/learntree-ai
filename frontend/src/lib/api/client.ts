import conf from '@/config'
import { generateCorrelationId, CORRELATION_ID_HEADER } from '@/lib/correlation-id'
import type { paths } from './types.gen'

// API configuration
const API_BASE_URL = conf.ApiBaseUrl

// Type helpers for extracting request/response types
type ApiPath = keyof paths
type ApiMethod<Path extends ApiPath> = keyof paths[Path]
type ApiRequest<
  Path extends ApiPath,
  Method extends ApiMethod<Path>
> = paths[Path][Method] extends { requestBody?: { content: { 'application/json': infer R } } }
  ? R
  : never

type ApiResponse<
  Path extends ApiPath,
  Method extends ApiMethod<Path>
> = paths[Path][Method] extends { responses: { 200: { content: { 'application/json': infer R } } } }
  ? R
  : void

type ApiQueryParams<
  Path extends ApiPath,
  Method extends ApiMethod<Path>
> = paths[Path][Method] extends { parameters: { query: infer Q } }
  ? Q
  : never

// Base fetch wrapper
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Track if we're currently refreshing to prevent multiple refresh attempts
let isRefreshing = false
let refreshSubscribers: ((token: boolean) => void)[] = []

function subscribeTokenRefresh(callback: (token: boolean) => void) {
  refreshSubscribers.push(callback)
}

function onTokenRefreshed(success: boolean) {
  refreshSubscribers.forEach((callback) => callback(success))
  refreshSubscribers = []
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      [CORRELATION_ID_HEADER]: generateCorrelationId(),
      ...options.headers,
    },
    credentials: 'include', // Include cookies for authentication
  }

  try {
    const response = await fetch(url, config)

    // Handle 401 errors with automatic token refresh
    if (response.status === 401 && !isRetry && !endpoint.includes('/refresh')) {
      if (isRefreshing) {
        // Wait for the current refresh to complete
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((success) => {
            if (success) {
              // Retry the original request
              apiRequest<T>(endpoint, options, true).then(resolve).catch(reject)
            } else {
              reject(new ApiError('Authentication failed', 401))
            }
          })
        })
      }

      // Start token refresh
      isRefreshing = true

      try {
        // Dynamically import to avoid circular dependency
        const { refreshAuthToken } = await import('./auth')
        const refreshSuccess = await refreshAuthToken()

        isRefreshing = false
        onTokenRefreshed(refreshSuccess)

        if (refreshSuccess) {
          // Retry the original request with the new token
          return apiRequest<T>(endpoint, options, true)
        }

        throw new ApiError('Session expired, please login again', 401)
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
        isRefreshing = false
        onTokenRefreshed(false)
        throw new ApiError('Session expired, please login again', 401)
      }
    }

    if (!response.ok) {
      const contentType = response.headers.get('content-type')
      if (contentType?.includes('application/json') || contentType?.includes('application/problem+json')) {
        const errorData = await response.json()
        throw new ApiError(
          errorData.title || errorData.message || response.statusText,
          response.status,
          errorData.errors
        )
      }
      throw new ApiError(response.statusText, response.status)
    }

    // Handle empty responses (204 No Content)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return undefined as T
    }

    return response.json()
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error occurred',
      0
    )
  }
}

// Typed API client
export const apiClient = {
  // Generic methods
  get: <Path extends ApiPath>(
    path: Path,
    params?: ApiQueryParams<Path, 'get'>
  ): Promise<ApiResponse<Path, 'get'>> => {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return apiRequest(`${path}${queryString}`, { method: 'GET' })
  },

  post: <Path extends ApiPath>(
    path: Path,
    data?: ApiRequest<Path, 'post'>,
    params?: ApiQueryParams<Path, 'post'>
  ): Promise<ApiResponse<Path, 'post'>> => {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return apiRequest(`${path}${queryString}`, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  },

  put: <Path extends ApiPath>(
    path: Path,
    data?: ApiRequest<Path, 'put'>
  ): Promise<ApiResponse<Path, 'put'>> => {
    return apiRequest(path, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  },

  delete: <Path extends ApiPath>(
    path: Path
  ): Promise<ApiResponse<Path, 'delete'>> => {
    return apiRequest(path, { method: 'DELETE' })
  },
}
