import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useUserInfo, useLogout, type UserInfoResponse } from './api'
import { onAuthFailure } from './token-refresh'
import { initCrossTabAuth, onCrossTabAuthEvent } from './cross-tab-auth'

type User = UserInfoResponse

interface AuthContextType {
  user: User | null | undefined
  isLoading: boolean
  isError: boolean
  isAuthenticated: boolean
  logout: () => void
  refetch: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * AuthProvider manages authentication state using React Query.
 *
 * Key improvements:
 * - Cross-tab synchronization (logout in one tab affects all tabs)
 * - Distinguishes between auth errors and network errors
 * - Proactive token refresh (before expiry)
 * - Single source of truth (API response only, not localStorage)
 * - Better loading states
 *
 * Token refresh is handled automatically by the API client's 401 interceptor.
 * Auth state comes from user-info API response, not localStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, isError, refetch } = useUserInfo()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Initialize cross-tab auth sync (once)
  useEffect(() => {
    initCrossTabAuth()
  }, [])

  // Handle cross-tab auth events
  useEffect(() => {
    const unsubscribe = onCrossTabAuthEvent((eventType) => {
      if (eventType === 'logout') {
        // Another tab logged out - sync this tab
        console.info('Logout detected in another tab')
        queryClient.clear()
        navigate({ to: '/login', search: { redirect: window.location.pathname }})
      } else if (eventType === 'login') {
        // Another tab logged in - refetch user info
        console.info('Login detected in another tab')
        refetch()
      } else if (eventType === 'token_refresh') {
        // Another tab refreshed token - our cookies are updated too
        console.debug('Token refresh detected in another tab')
        // No action needed - cookies are shared across tabs
      }
    })

    return unsubscribe
  }, [navigate, refetch, queryClient])

  // Handle auth failures (token expired, can't refresh)
  useEffect(() => {
    const unsubscribe = onAuthFailure(() => {
      // Token refresh failed - redirect to login
      console.warn('Authentication failed - redirecting to login')

      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        navigate({
          to: '/login',
          search: {
            redirect: window.location.pathname,
          },
        })
      }
    })

    return unsubscribe
  }, [navigate])

  const logout = () => {
    logoutMutation.mutate()
  }

  // Distinguish between loading, error, and authenticated states
  // Auth state comes from API response only (not localStorage)
  const value = {
    user: user ?? null,
    isLoading,
    isError,
    isAuthenticated: !!user && !isError,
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
