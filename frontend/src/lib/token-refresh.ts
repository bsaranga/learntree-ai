// Shared token refresh logic for API clients

// Track if we're currently refreshing to prevent multiple refresh attempts
let isRefreshing = false
let refreshSubscribers: ((success: boolean) => void)[] = []

// Auth failure handlers - called when refresh fails (expired/missing refresh token)
let authFailureHandlers: (() => void)[] = []

export function subscribeTokenRefresh(callback: (success: boolean) => void) {
  refreshSubscribers.push(callback)
}

export function onTokenRefreshed(success: boolean) {
  refreshSubscribers.forEach((callback) => callback(success))
  refreshSubscribers = []
}

export function getIsRefreshing() {
  return isRefreshing
}

export function setIsRefreshing(value: boolean) {
  isRefreshing = value
}

/**
 * Subscribe to auth failure events.
 * Called when token refresh fails (e.g., refresh token expired/missing).
 * Returns an unsubscribe function.
 */
export function onAuthFailure(handler: () => void): () => void {
  authFailureHandlers.push(handler)
  return () => {
    authFailureHandlers = authFailureHandlers.filter(h => h !== handler)
  }
}

/**
 * Trigger auth failure handlers.
 * Called when refresh token is expired/missing and user needs to re-authenticate.
 */
export function triggerAuthFailure() {
  authFailureHandlers.forEach(handler => {
    try {
      handler()
    } catch (error) {
      console.error('Error in auth failure handler:', error)
    }
  })
}

export async function refreshToken(): Promise<boolean> {
  const { refreshAuthToken } = await import('./api/auth')
  return refreshAuthToken()
}
