import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { apiClient } from './client'
import { tokenStorage } from '../token-storage'
import type { components } from './types.gen'

// Type aliases for cleaner code
type RegisterRequest = components['schemas']['RegisterRequest']
type LoginRequest = components['schemas']['LoginRequest']
type LoginResponse = components['schemas']['LoginResponse']
type ForgotPasswordRequest = components['schemas']['ForgotPasswordRequest']
type ResetPasswordRequest = components['schemas']['ResetPasswordRequest']
type ResendConfirmationEmailRequest = components['schemas']['ResendConfirmationEmailRequest']
type RefreshTokenRequest = components['schemas']['RefreshTokenRequest']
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
    onSuccess: (response: LoginResponse) => {
      // Mark as authenticated (tokens are stored as HttpOnly cookies by backend)
      tokenStorage.setAuthenticated(true)
      tokenStorage.setLastRefresh()

      // Invalidate any user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] })
      // Navigate to redirect URL or dashboard
      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        navigate({ to: '/dashboard' })
      }
    },
  })
}

export const useLogout = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiClient.post('/api/Authentication/logout'),
    onSuccess: () => {
      // Clear stored refresh token
      tokenStorage.clearTokens()
      // Clear all queries
      queryClient.clear()
      // Navigate to login
      navigate({ to: '/login' })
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
      navigate({ to: '/login' })
    },
  })
}

export const useConfirmEmail = () => {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (params: { userId: string; code: string; changedEmail?: string }) =>
      apiClient.get('/api/Authentication/confirm-email', params),
    onSuccess: () => {
      // Navigate to login after successful confirmation
      navigate({ to: '/login' })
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
export async function refreshAuthToken(): Promise<boolean> {
  try {
    // Send empty request - backend reads refresh_token from cookie
    const response: RefreshTokenResponse = await apiClient.post('/api/Authentication/refresh')

    if (response) {
      // Backend sets new access_token and refresh_token cookies automatically
      // Just update our local auth state
      tokenStorage.setAuthenticated(true)
      tokenStorage.setLastRefresh()
      return true
    }

    return false
  } catch (error) {
    console.error('Failed to refresh token:', error)
    tokenStorage.clearTokens()
    return false
  }
}

// Hook for manually refreshing the token
export const useRefreshToken = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const success = await refreshAuthToken()
      if (!success) {
        throw new Error('Failed to refresh token')
      }
      return success
    },
    onSuccess: () => {
      // Invalidate user queries to refetch with new token
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
  })
}
