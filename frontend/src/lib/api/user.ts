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
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  })
}

// Export types for use in components
export type { UserInfoResponse }
