import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from './client'
import type { components } from './types.gen'

// Type aliases for cleaner code
type ConceptMapResponse = components['schemas']['ConceptMapResponse']

// Concept map queries
export const useConceptMapHistory = () => {
  return useQuery({
    queryKey: ['concept-maps'],
    queryFn: () => apiClient.get('/api/ConceptMap'),
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false,
  })
}

// Concept map mutations
export const useDeleteConceptMap = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/ConceptMap/${id}` as '/api/ConceptMap/{id}'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concept-maps'] })
    },
  })
}

// Check if concept map is initialized
export const useConceptMapInitialized = (id: string) => {
  return useQuery({
    queryKey: ['conceptMap', id, 'initialized'],
    queryFn: () => apiClient.get(`/api/ConceptMap/${id}/initialized` as '/api/ConceptMap/{id}/initialized'),
    staleTime: 0,
    refetchOnMount: 'always',
  })
}

// Get subgraphs for a concept map
export const useSubGraphs = (conceptMapId: string) => {
  return useQuery({
    queryKey: ['subGraphs', conceptMapId],
    queryFn: () => apiClient.get(`/api/SubGraph/${conceptMapId}` as '/api/SubGraph/{conceptMapId}'),
    staleTime: 0,
    refetchOnMount: 'always',
  })
}

// Export types for use in components
export type { ConceptMapResponse }
