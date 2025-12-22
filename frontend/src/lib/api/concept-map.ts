import { useQuery } from '@tanstack/react-query'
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

// Export types for use in components
export type { ConceptMapResponse }
