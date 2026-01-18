import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { apiClient } from './client'
import { tokenStorage } from '../token-storage'
import type { components } from './types.gen'

// Type aliases for cleaner code
type RegisterRequest = components['schemas']['RegisterRequest']
type ConfirmEmailRequest = components['schemas']['ConfirmEmailRequest']
type LoginRequest = components['schemas']['LoginRequest']
type ForgotPasswordRequest = components['schemas']['ForgotPasswordRequest']
type ResetPasswordRequest = components['schemas']['ResetPasswordRequest']
type ResendConfirmationEmailRequest = components['schemas']['ResendConfirmationEmailRequest']
type RefreshTokenResponse = components['schemas']['RefreshTokenResponse']

// Auth API mutations
export const useRegister = () => {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: RegisterRequest) =>
      apiClient.post('/api/Authentication/register', data),
    onSuccess: (_data, variables) => {
      // Navigate to confirmation page with email
      navigate({
        to: '/confirm-email',
        search: {
          email: variables.email || '',
          userId: ''
        }
      })
    },
  })
}

export const useLogin = (redirectUrl?: string) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: LoginRequest) =>
      apiClient.post('/api/Authentication/login', data),
    onSuccess: async () => {
      const { broadcastLogin } = await import('../cross-tab-auth')

      // Store token metadata (expiry: 15 minutes from now)
      const expiryDate = new Date(Date.now() + 15 * 60 * 1000)
      tokenStorage.setLastRefresh(expiryDate)

      // Broadcast login to other tabs
      broadcastLogin()

      // Invalidate any user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Navigate to redirect URL or home page
      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        navigate({ to: '/' })
      }
    },
  })
}

export const useLogout = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiClient.post('/api/Authentication/logout'),
    onSuccess: async () => {
      const { broadcastLogout } = await import('../cross-tab-auth')

      // Clear token metadata
      tokenStorage.clearMetadata()

      // Broadcast logout to other tabs
      broadcastLogout()

      // Clear all queries
      queryClient.clear()

      // Navigate to login
      navigate({ to: '/login', search: { redirect: location.pathname }})
    },
  })
}

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) =>
      apiClient.post('/api/Authentication/forgot-password', data),
  })
}

export const useResetPassword = () => {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: ResetPasswordRequest) =>
      apiClient.post('/api/Authentication/reset-password', data),
    onSuccess: () => {
      // Navigate to login after successful reset
      navigate({ to: '/login', search: { redirect: location.pathname }})
    },
  })
}

export const useConfirmEmail = () => {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (data: ConfirmEmailRequest) =>
      apiClient.post('/api/Authentication/confirm-email', data),
    onSuccess: () => {
      // Navigate to login after successful confirmation
      navigate({ to: '/login', search: { redirect: location.pathname }})
    },
  })
}

export const useResendConfirmationEmail = () => {
  return useMutation({
    mutationFn: (data: ResendConfirmationEmailRequest) =>
      apiClient.post('/api/Authentication/resend-confirmation-email', data),
  })
}

// Refresh token function (no redirect/navigation, just refresh the token)
// The backend reads the refresh_token from cookies and issues new tokens as cookies
// NOTE: This function should NOT manage isRefreshing state - the caller (interceptor) does that
export async function refreshAuthToken(): Promise<boolean> {
  const { triggerAuthFailure } = await import('../token-refresh')
  const { broadcastTokenRefresh } = await import('../cross-tab-auth')

  try {
    // Send empty request - backend reads refresh_token from cookie
    // The interceptor will NOT intercept this because endpoint.includes('/refresh')
    const response: RefreshTokenResponse = await apiClient.post('/api/Authentication/refresh')

    if (response) {
      // Backend sets new access_token and refresh_token cookies automatically
      // Store refresh metadata (expiry: 15 minutes from now)
      const expiryDate = new Date(Date.now() + 15 * 60 * 1000)
      tokenStorage.setLastRefresh(expiryDate)

      // Notify other tabs about token refresh
      broadcastTokenRefresh()

      return true
    }

    // Refresh failed - token likely expired or missing
    tokenStorage.clearMetadata()
    triggerAuthFailure()
    return false
  } catch (error) {
    console.error('Failed to refresh token:', error)
    tokenStorage.clearMetadata()
    triggerAuthFailure()
    return false
  }
}

// Hook for manually refreshing the token
// This is for user-initiated refresh, but should still respect the shared lock
export const useRefreshToken = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const {
        getIsRefreshing,
        setIsRefreshing,
        subscribeTokenRefresh,
        onTokenRefreshed,
      } = await import('../token-refresh')

      // If already refreshing (from interceptor), wait for it
      if (getIsRefreshing()) {
        return new Promise<boolean>((resolve) => {
          subscribeTokenRefresh((success) => {
            resolve(success)
          })
        })
      }

      // Otherwise, do the refresh with lock
      setIsRefreshing(true)
      try {
        const success = await refreshAuthToken()
        setIsRefreshing(false)
        onTokenRefreshed(success)

        if (!success) {
          throw new Error('Failed to refresh token')
        }
        return success
      } catch (error) {
        setIsRefreshing(false)
        onTokenRefreshed(false)
        throw error
      }
    },
    onSuccess: () => {
      // Invalidate user queries to refetch with new token
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}

// WebSocket token response type
type WebSocketTokenResponse = components['schemas']['WebSocketTokenResponse']

export interface WebSocketTokenData {
  token: string | null
  expiresInSeconds: number
  expiresAt: Date
}

// Fetch a short-lived token for WebSocket connections
// Returns token, expiry in seconds, and calculated expiry timestamp
export async function getWebSocketToken(): Promise<WebSocketTokenData> {
  const response: WebSocketTokenResponse = await apiClient.get('/api/Authentication/ws-token')

  // Calculate absolute expiry time
  const expiresAt = new Date(Date.now() + response.expiresInSeconds * 1000)

  return {
    token: response.token,
    expiresInSeconds: response.expiresInSeconds,
    expiresAt
  }
}
