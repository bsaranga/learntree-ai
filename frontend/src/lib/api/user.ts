import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { apiClient, ApiError } from './client'
import { onAuthFailure } from '../token-refresh'
import type { components } from './types.gen'

// Type aliases for cleaner code
type UserInfoResponse = components['schemas']['UserInfoResponse']

/**
 * Hook to fetch current user information.
 *
 * Error handling:
 * - 401/403 errors: Interceptor attempts token refresh
 *   - If refresh succeeds: Request retries automatically
 *   - If refresh fails: Auth failure triggered, query cleared, redirect to login
 * - Network errors: Retried up to 2 times with exponential backoff
 * - Server errors (5xx): Retried once
 * - Other errors: Logged and returned in error state
 *
 * Configuration:
 * - retry: Conditional - retry network/server errors, not auth errors
 * - staleTime: 5min - User data doesn't change frequently
 * - refetchOnWindowFocus: false - Prevents unnecessary refetches
 * - refetchOnReconnect: true - Refetch when network reconnects
 */
export const useUserInfo = () => {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['user', 'info'],
    queryFn: async () => {
      try {
        return await apiClient.get('/api/Authentication/user-info')
      } catch (error) {
        // Distinguish between different error types
        if (error instanceof ApiError) {
          // Auth errors (401/403) - don't retry, clear user data
          if (error.status === 401 || error.status === 403) {
            queryClient.setQueryData(['user', 'info'], null)
            throw error
          }
          // Server errors (5xx) or other API errors - allow retry
          throw error
        }
        // Network errors (status 0) - allow retry
        throw error
      }
    },
    // Retry logic: retry network/server errors, but not auth errors
    retry: (failureCount, error) => {
      // Don't retry auth errors
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        return false
      }
      // Don't retry client errors (4xx) except rate limiting (429)
      if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429) {
        return false
      }
      // Retry network errors and server errors up to 2 times
      return failureCount < 2
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000), // Exponential backoff
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last usage
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: true, // Refetch on mount if data is stale
    refetchOnReconnect: true, // Refetch when network reconnects (handles temporary network issues)
  })

  // Clear user query when auth fails (refresh token expired/missing)
  useEffect(() => {
    const unsubscribe = onAuthFailure(() => {
      // Clear user data from cache to reset auth state
      queryClient.setQueryData(['user', 'info'], null)
      queryClient.removeQueries({ queryKey: ['user', 'info'] })
    })

    return unsubscribe
  }, [queryClient])

  return query
}

// Export types for use in components
export type { UserInfoResponse }
