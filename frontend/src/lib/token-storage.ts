/**
 * Token metadata storage for cookie-based authentication.
 *
 * IMPORTANT: Actual tokens are stored as HttpOnly cookies by the backend.
 * This module ONLY stores metadata for optimization (not auth state).
 *
 * Auth state comes from API response only, not localStorage.
 */

const LAST_REFRESH_KEY = 'last_token_refresh'
const TOKEN_EXPIRY_KEY = 'token_expiry'

export const tokenStorage = {
  /**
   * Update last refresh timestamp.
   * Used to track when we last refreshed tokens.
   */
  setLastRefresh: (expiryDate?: Date) => {
    try {
      localStorage.setItem(LAST_REFRESH_KEY, new Date().toISOString())
      if (expiryDate) {
        localStorage.setItem(TOKEN_EXPIRY_KEY, expiryDate.toISOString())
      }
    } catch (error) {
      // localStorage might be disabled (Safari private mode)
      console.debug('Failed to store refresh metadata:', error)
    }
  },

  /**
   * Get last refresh timestamp.
   * Returns null if never refreshed or storage unavailable.
   */
  getLastRefresh: (): Date | null => {
    try {
      const timestamp = localStorage.getItem(LAST_REFRESH_KEY)
      return timestamp ? new Date(timestamp) : null
    } catch (error) {
      console.debug('Failed to get refresh metadata:', error)
      return null
    }
  },

  /**
   * Get estimated token expiry time.
   * Returns null if not available.
   */
  getTokenExpiry: (): Date | null => {
    try {
      const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY)
      return expiry ? new Date(expiry) : null
    } catch (error) {
      console.debug('Failed to get token expiry:', error)
      return null
    }
  },

  /**
   * Check if token is expired or will expire soon.
   * @param bufferSeconds - Seconds before expiry to consider "expired" (default: 60)
   */
  isTokenExpiringSoon: (bufferSeconds: number = 60): boolean => {
    try {
      const expiry = tokenStorage.getTokenExpiry()
      if (!expiry) return false // Unknown, assume not expiring

      const now = new Date()
      const bufferMs = bufferSeconds * 1000
      return (expiry.getTime() - now.getTime()) < bufferMs
    } catch (error) {
      console.debug('Failed to check token expiry:', error)
      return false
    }
  },

  /**
   * Clear all token metadata.
   * Called on logout or when auth fails.
   */
  clearMetadata: () => {
    try {
      localStorage.removeItem(LAST_REFRESH_KEY)
      localStorage.removeItem(TOKEN_EXPIRY_KEY)
    } catch (error) {
      console.debug('Failed to clear token metadata:', error)
    }
  },
}
