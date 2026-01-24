import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from './client'
import type { components } from './types.gen'

// Type aliases for cleaner code
type KnowledgeGraphResponse = components['schemas']['KnowledgeGraphResponse']

// Knowledge graph queries
export const useKnowledgeGraphHistory = () => {
  return useQuery({
    queryKey: ['knowledge-graphs'],
    queryFn: () => apiClient.get('/api/KnowledgeGraph'),
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
  })
}

// Knowledge graph mutations
export const useDeleteKnowledgeGraph = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/KnowledgeGraph/${id}` as '/api/KnowledgeGraph/{id}'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-graphs'] })
    },
  })
}

// Export types for use in components
export type { KnowledgeGraphResponse }
