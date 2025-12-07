// Shared token refresh logic for API clients

// Track if we're currently refreshing to prevent multiple refresh attempts
let isRefreshing = false
let refreshSubscribers: ((success: boolean) => void)[] = []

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

export async function refreshToken(): Promise<boolean> {
  const { refreshAuthToken } = await import('./api/auth')
  return refreshAuthToken()
}
