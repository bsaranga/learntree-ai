/**
 * Cross-tab authentication synchronization.
 *
 * Ensures auth state is synchronized across all browser tabs/windows.
 * Uses localStorage events and BroadcastChannel API.
 */

const LOGOUT_EVENT_KEY = 'auth_logout_event'
const LOGIN_EVENT_KEY = 'auth_login_event'
const CHANNEL_NAME = 'auth_channel'

type AuthEventType = 'logout' | 'login' | 'token_refresh'

interface AuthEvent {
  type: AuthEventType
  timestamp: number
}

type AuthEventHandler = (event: AuthEventType) => void

let eventHandlers: AuthEventHandler[] = []
let broadcastChannel: BroadcastChannel | null = null
let isInitialized = false

/**
 * Initialize cross-tab auth synchronization.
 * Call this once when the app starts.
 */
export function initCrossTabAuth() {
  if (isInitialized) return

  // Use BroadcastChannel API if available (modern browsers)
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME)
      broadcastChannel.onmessage = (event) => {
        const authEvent: AuthEvent = event.data
        notifyHandlers(authEvent.type)
      }
    } catch (error) {
      console.debug('BroadcastChannel not available:', error)
    }
  }

  // Fallback: Use storage events (works in older browsers)
  window.addEventListener('storage', (e) => {
    if (e.key === LOGOUT_EVENT_KEY && e.newValue) {
      notifyHandlers('logout')
    } else if (e.key === LOGIN_EVENT_KEY && e.newValue) {
      notifyHandlers('login')
    }
  })

  isInitialized = true
}

/**
 * Subscribe to cross-tab auth events.
 * Returns an unsubscribe function.
 */
export function onCrossTabAuthEvent(handler: AuthEventHandler): () => void {
  eventHandlers.push(handler)
  return () => {
    eventHandlers = eventHandlers.filter(h => h !== handler)
  }
}

/**
 * Broadcast logout event to all tabs.
 * Call this when user logs out.
 */
export function broadcastLogout() {
  const event: AuthEvent = {
    type: 'logout',
    timestamp: Date.now()
  }

  // BroadcastChannel (modern)
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage(event)
    } catch (error) {
      console.debug('Failed to broadcast via channel:', error)
    }
  }

  // Storage event fallback (for older browsers and same-origin tabs)
  try {
    localStorage.setItem(LOGOUT_EVENT_KEY, event.timestamp.toString())
    // Clean up immediately (we only need the event, not persistent storage)
    setTimeout(() => localStorage.removeItem(LOGOUT_EVENT_KEY), 100)
  } catch (error) {
    console.debug('Failed to broadcast via storage:', error)
  }
}

/**
 * Broadcast login event to all tabs.
 * Call this when user logs in.
 */
export function broadcastLogin() {
  const event: AuthEvent = {
    type: 'login',
    timestamp: Date.now()
  }

  // BroadcastChannel (modern)
  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage(event)
    } catch (error) {
      console.debug('Failed to broadcast via channel:', error)
    }
  }

  // Storage event fallback
  try {
    localStorage.setItem(LOGIN_EVENT_KEY, event.timestamp.toString())
    setTimeout(() => localStorage.removeItem(LOGIN_EVENT_KEY), 100)
  } catch (error) {
    console.debug('Failed to broadcast via storage:', error)
  }
}

/**
 * Broadcast token refresh event to all tabs.
 * Call this after successfully refreshing tokens.
 */
export function broadcastTokenRefresh() {
  const event: AuthEvent = {
    type: 'token_refresh',
    timestamp: Date.now()
  }

  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage(event)
    } catch (error) {
      console.debug('Failed to broadcast token refresh:', error)
    }
  }
}

/**
 * Cleanup cross-tab auth resources.
 * Call this when unmounting the app (rare).
 */
export function cleanupCrossTabAuth() {
  if (broadcastChannel) {
    broadcastChannel.close()
    broadcastChannel = null
  }
  eventHandlers = []
  isInitialized = false
}

// Internal helper to notify all handlers
function notifyHandlers(eventType: AuthEventType) {
  eventHandlers.forEach(handler => {
    try {
      handler(eventType)
    } catch (error) {
      console.error('Error in cross-tab auth handler:', error)
    }
  })
}
