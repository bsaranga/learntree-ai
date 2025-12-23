import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import { apiClient } from '@/lib/api/client'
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

// Export types
export type { ConceptMapRequest, ConceptMapResponse }
