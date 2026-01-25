import conf from '@/config'
import type { paths } from './types.gen'
import { CORRELATION_ID_HEADER, generateCorrelationId } from '../correlation-id'
import {
  subscribeTokenRefresh,
  onTokenRefreshed,
  getIsRefreshing,
  setIsRefreshing,
  refreshToken,
} from '@/lib/token-refresh'

// LLM Service API configuration
const LLM_SERVICE_BASE_URL = conf.ApiBaseUrl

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

// LLM Service API Error
export class LLMServiceError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>
  ) {
    super(message)
    this.name = 'LLMServiceError'
  }
}

async function llmServiceRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false
): Promise<T> {
  const url = `${LLM_SERVICE_BASE_URL}${endpoint}`

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      [CORRELATION_ID_HEADER]: generateCorrelationId(),
      ...options.headers,
    },
    credentials: 'include',
  }

  try {
    const response = await fetch(url, config)

    // Handle 401 errors with automatic token refresh
    if (response.status === 401 && !isRetry && !endpoint.includes('/refresh')) {
      if (getIsRefreshing()) {
        // Wait for the current refresh to complete
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((success) => {
            if (success) {
              // Retry the original request
              llmServiceRequest<T>(endpoint, options, true).then(resolve).catch(reject)
            } else {
              reject(new LLMServiceError('Authentication failed', 401))
            }
          })
        })
      }

      // Start token refresh
      setIsRefreshing(true)

      try {
        const refreshSuccess = await refreshToken()

        setIsRefreshing(false)
        onTokenRefreshed(refreshSuccess)

        if (refreshSuccess) {
          // Retry the original request with the new token
          return llmServiceRequest<T>(endpoint, options, true)
        }

        throw new LLMServiceError('Session expired, please login again', 401)
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError)
        setIsRefreshing(false)
        onTokenRefreshed(false)
        throw new LLMServiceError('Session expired, please login again', 401)
      }
    }

    if (!response.ok) {
      const contentType = response.headers.get('content-type')
      if (contentType?.includes('application/json')) {
        const errorData = await response.json()
        throw new LLMServiceError(
          errorData.detail || errorData.message || response.statusText,
          response.status,
          errorData.errors
        )
      }
      throw new LLMServiceError(response.statusText, response.status)
    }

    // Handle empty responses (204 No Content)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return undefined as T
    }

    return response.json()
  } catch (error) {
    if (error instanceof LLMServiceError) {
      throw error
    }
    throw new LLMServiceError(
      error instanceof Error ? error.message : 'Network error occurred',
      0
    )
  }
}

// Typed LLM Service API client
export const llmServiceClient = {
  // Generic methods
  get: <Path extends ApiPath>(
    path: Path,
    params?: ApiQueryParams<Path, 'get'>
  ): Promise<ApiResponse<Path, 'get'>> => {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return llmServiceRequest(`${path}${queryString}`, { method: 'GET' })
  },

  post: <Path extends ApiPath>(
    path: Path,
    data?: ApiRequest<Path, 'post'>,
    params?: ApiQueryParams<Path, 'post'>,
    options?: { signal?: AbortSignal; headers?: Record<string, string> }
  ): Promise<ApiResponse<Path, 'post'>> => {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return llmServiceRequest(`${path}${queryString}`, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      signal: options?.signal,
      headers: options?.headers,
    })
  },

  put: <Path extends ApiPath>(
    path: Path,
    data?: ApiRequest<Path, 'put'>
  ): Promise<ApiResponse<Path, 'put'>> => {
    return llmServiceRequest(path, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  },

  delete: <Path extends ApiPath>(
    path: Path
  ): Promise<ApiResponse<Path, 'delete'>> => {
    return llmServiceRequest(path, { method: 'DELETE' })
  },
}
