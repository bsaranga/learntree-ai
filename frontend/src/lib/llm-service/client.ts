import conf from '@/config'
import type { paths } from './types.gen'
import { CORRELATION_ID_HEADER, generateCorrelationId } from '../correlation-id'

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
  options: RequestInit = {}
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
    params?: ApiQueryParams<Path, 'post'>
  ): Promise<ApiResponse<Path, 'post'>> => {
    const queryString = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return llmServiceRequest(`${path}${queryString}`, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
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
