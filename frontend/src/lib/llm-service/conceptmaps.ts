import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import { apiClient } from '@/lib/api/client'
import { directStreamParser } from '@/lib/utils'
import type { components } from './types.gen'
import conf from '@/config'

// Type aliases
type ConceptMapRequest = components['schemas']['ConceptMapRequest']
type ConceptMapResponse = components['schemas']['ConceptMapResponse']

// Query key factory
export const conceptMapKeys = {
  all: ['conceptMaps'] as const,
  detail: (id: string) => [...conceptMapKeys.all, id] as const,
  initialize: (id: string) => [...conceptMapKeys.all, 'initialize', id] as const,
}

/**
 * Create a new concept map with AI-generated metadata.
 *
 * Extracts:
 * - A title for the concept map based on the user prompt
 * - Field/discipline tags for categorization
 *
 * @param request - The concept map creation request
 * @returns Promise<ConceptMapResponse> - The created concept map
 * @throws LLMServiceError if the request fails
 */
async function createConceptMap(request: ConceptMapRequest): Promise<ConceptMapResponse> {
  return llmServiceClient.post('/api/llm/conceptmaps/create', request)
}

/**
 * React Query hook for creating concept maps.
 * Automatically caches the result for retrieval via useConceptMap.
 */
export function useCreateConceptMap() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createConceptMap,
    onSuccess: (data) => {
      // Cache the created concept map for later retrieval
      queryClient.setQueryData(conceptMapKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['concept-maps'] })
    },
  })
}

/**
 * React Query hook for retrieving a concept map by ID.
 * First checks cache (populated when creating), then fetches from API.
 */
export function useConceptMap(id: string): ReturnType<typeof useQuery<ConceptMapResponse>> {
  return useQuery({
    queryKey: conceptMapKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get(`/api/ConceptMap/${id}` as '/api/ConceptMap/{id}')
      return {
        id: response.id ?? '',
        name: response.name ?? '',
        user_prompt: response.user_prompt ?? '',
        field_tags: response.field_tags ?? [],
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/**
 * Stream concept map initialization data from the backend.
 * Uses fetch with streaming response and passes chunks to a reducer callback.
 *
 * @param conceptMapId - The ID of the concept map to initialize
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function initializeConceptMapStream(
  conceptMapId: string,
  reducer: (payload: string) => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/conceptmaps/initialize/${conceptMapId}`

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to initialize concept map: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await directStreamParser(response.body.getReader(), reducer)
}

/**
 * React Query hook for streaming concept map initialization.
 * Wraps initializeConceptMapStream in a useMutation for better integration with TanStack Query.
 *
 * @param conceptMapId - The ID of the concept map to initialize
 * @param reducer - Callback function that receives each streamed chunk
 */
export function useInitializeConceptMapStream(
  conceptMapId: string,
  reducer: (payload: string) => void
) {
  return useMutation({
    mutationFn: ({ signal }: { signal?: AbortSignal }) =>
      initializeConceptMapStream(conceptMapId, reducer, { signal }),
  })
}

// Export types
export type { ConceptMapRequest, ConceptMapResponse }
