import { createContext, useContext, type ReactNode } from 'react'
import { useUserInfo, useLogout, type UserInfoResponse } from './api'

type User = UserInfoResponse

interface AuthContextType {
  user: User | null | undefined
  isLoading: boolean
  isAuthenticated: boolean
  logout: () => void
  refetch: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * AuthProvider manages authentication state using React Query.
 *
 * Token refresh is handled automatically by the API client's 401 interceptor
 * (see /lib/api/client.ts). When any request returns 401, the interceptor:
 * 1. Pauses all pending requests
 * 2. Attempts to refresh the token using the refresh_token cookie
 * 3. Retries all failed requests with the new token
 *
 * This approach is more efficient than scheduled refreshes because:
 * - No unnecessary refresh requests
 * - Tokens are only refreshed when actually needed
 * - Prevents race conditions from multiple refresh attempts
 * - Works seamlessly across all API calls
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, refetch } = useUserInfo()
  const logoutMutation = useLogout()

  const logout = () => {
    logoutMutation.mutate()
  }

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
