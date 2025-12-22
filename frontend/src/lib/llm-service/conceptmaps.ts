import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import type { components } from './types.gen'

// Type aliases
type ConceptMapRequest = components['schemas']['ConceptMapRequest']
type ConceptMapResponse = components['schemas']['ConceptMapResponse']

// Query key factory
export const conceptMapKeys = {
  all: ['conceptMaps'] as const,
  detail: (id: string) => [...conceptMapKeys.all, id] as const,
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
      queryClient.setQueryData(conceptMapKeys.detail(data.id), data)
    },
  })
}

/**
 * React Query hook for retrieving a cached concept map by ID.
 * This retrieves data that was cached when the concept map was created.
 */
export function useConceptMap(id: string): ReturnType<typeof useQuery<ConceptMapResponse>> {
  return useQuery({
    queryKey: conceptMapKeys.detail(id),
    queryFn: () => {
      // This should never be called since data is set via setQueryData
      // But we need a queryFn for useQuery
      throw new Error(`Concept map ${id} not found in cache`)
    },
    // Don't refetch - data comes from cache only
    staleTime: Infinity,
    retry: false,
  })
}

// Export types
export type { ConceptMapRequest, ConceptMapResponse }
