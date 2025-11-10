// Token storage utilities for cookie-based authentication
// Tokens (access_token and refresh_token) are stored as HttpOnly cookies by the backend
// This file provides utilities for tracking authentication state in localStorage

const AUTH_STATE_KEY = 'auth_state'
const LAST_REFRESH_KEY = 'last_token_refresh'

interface AuthState {
  isAuthenticated: boolean
  lastActivity: string
}

export const tokenStorage = {
  // Mark user as authenticated (called after successful login/refresh)
  setAuthenticated: (authenticated: boolean) => {
    try {
      const state: AuthState = {
        isAuthenticated: authenticated,
        lastActivity: new Date().toISOString(),
      }
      localStorage.setItem(AUTH_STATE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Failed to store auth state:', error)
    }
  },

  // Check if user is marked as authenticated in localStorage
  isAuthenticated: (): boolean => {
    try {
      const stateJson = localStorage.getItem(AUTH_STATE_KEY)
      if (!stateJson) return false
      const state: AuthState = JSON.parse(stateJson)
      return state.isAuthenticated
    } catch (error) {
      console.error('Failed to get auth state:', error)
      return false
    }
  },

  // Update last refresh timestamp
  setLastRefresh: () => {
    try {
      localStorage.setItem(LAST_REFRESH_KEY, new Date().toISOString())
    } catch (error) {
      console.error('Failed to store last refresh time:', error)
    }
  },

  // Get last refresh timestamp
  getLastRefresh: (): Date | null => {
    try {
      const timestamp = localStorage.getItem(LAST_REFRESH_KEY)
      return timestamp ? new Date(timestamp) : null
    } catch (error) {
      console.error('Failed to get last refresh time:', error)
      return null
    }
  },

  // Check if we should attempt a token refresh (every 10 minutes)
  shouldRefreshToken: (): boolean => {
    const lastRefresh = tokenStorage.getLastRefresh()
    if (!lastRefresh) return true // Never refreshed, should try
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    return lastRefresh < tenMinutesAgo
  },

  // Clear all authentication state
  clearTokens: () => {
    try {
      localStorage.removeItem(AUTH_STATE_KEY)
      localStorage.removeItem(LAST_REFRESH_KEY)
    } catch (error) {
      console.error('Failed to clear auth state:', error)
    }
  },
}
