import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useUserInfo, useLogout, type UserInfoResponse } from './api'
import { refreshAuthToken } from './api/auth'
import { tokenStorage } from './token-storage'

type User = UserInfoResponse

interface AuthContextType {
  user: User | null | undefined
  isLoading: boolean
  isAuthenticated: boolean
  logout: () => void
  refetch: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { data: user, isLoading, refetch } = useUserInfo()
  const logoutMutation = useLogout()

  const logout = () => {
    logoutMutation.mutate()
  }

  // Set up automatic token refresh
  useEffect(() => {
    // Check if we should refresh the token every minute
    const checkAndRefreshToken = async () => {
      if (user && tokenStorage.shouldRefreshToken()) {
        try {
          const success = await refreshAuthToken()
          if (success) {
            console.log('Token refreshed successfully')
            // Invalidate user info cache after successful token refresh
            // This ensures we get updated user data with the new token
            queryClient.invalidateQueries({ queryKey: ['user', 'info'] })
          }
        } catch (error) {
          console.error('Failed to refresh token:', error)
        }
      }
    }

    // Initial check
    checkAndRefreshToken()

    // Set up interval to check every minute
    const intervalId = setInterval(checkAndRefreshToken, 60 * 1000)

    return () => clearInterval(intervalId)
  }, [user, queryClient])

  const value = {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user,
    logout,
    refetch,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
