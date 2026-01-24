import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from './client'
import type { components } from './types.gen'

// Type aliases for cleaner code
type ConceptGraphResponse = components['schemas']['ConceptGraphResponse']

// Concept graph queries
export const useConceptGraphHistory = () => {
  return useQuery({
    queryKey: ['concept-graphs'],
    queryFn: () => apiClient.get('/api/ConceptGraph'),
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
  })
}

// Concept graph mutations
export const useDeleteConceptGraph = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/ConceptGraph/${id}` as '/api/ConceptGraph/{id}'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concept-graphs'] })
    },
  })
}

// Export types for use in components
export type { ConceptGraphResponse }
