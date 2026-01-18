import { useQuery } from '@tanstack/react-query'
import { apiClient } from './client'
import type { components } from './types.gen'

// Type aliases for cleaner code
type UserInfoResponse = components['schemas']['UserInfoResponse']

/**
 * Hook to fetch current user information.
 *
 * Configuration notes:
 * - retry: false - The API client's 401 interceptor handles refresh+retry internally
 * - staleTime: 5min - User data doesn't change frequently
 * - refetchOnWindowFocus: false - Prevents unnecessary refetches
 *
 * The interceptor in /lib/api/client.ts automatically:
 * 1. Detects 401/403 responses
 * 2. Refreshes the token using the refresh_token cookie
 * 3. Retries the original request with the new token
 * This all happens within a single React Query request, so no retry needed here.
 */
export const useUserInfo = () => {
  return useQuery({
    queryKey: ['user', 'info'],
    queryFn: () => apiClient.get('/api/Authentication/user-info'),
    retry: false, // Interceptor handles auth errors internally
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: true, // Refetch on mount if data is stale
    refetchOnReconnect: false, // Don't refetch on network reconnection
  })
}

// Export types for use in components
export type { UserInfoResponse }
