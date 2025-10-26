import { useQuery } from '@tanstack/react-query'
import { apiClient } from './client'
import type { components } from './types.gen'

// Type aliases for cleaner code
type UserInfoResponse = components['schemas']['UserInfoResponse']

// User management queries
export const useUserInfo = () => {
  return useQuery({
    queryKey: ['user', 'info'],
    queryFn: () => apiClient.get('/api/Authentication/user-info'),
    retry: false, // Don't retry if user is not authenticated
    staleTime: Infinity, // Data never goes stale automatically - only refetch on manual invalidation
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
    refetchOnReconnect: false, // Don't refetch on network reconnection
  })
}

// Export types for use in components
export type { UserInfoResponse }
