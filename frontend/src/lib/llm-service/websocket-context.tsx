/**
 * WebSocket context provider for app-wide WebSocket connection management.
 *
 * This context ensures a single WebSocket connection is established when
 * a user is authenticated, and provides connection state to all child components.
 */

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useWebSocket } from './websocket-hooks'
import type { WSConnectionState } from './websocket-types'
import type { WebSocketClient } from './websocket-client'

interface WebSocketContextType {
  /** Current WebSocket connection state */
  connectionState: WSConnectionState
  /** Whether the WebSocket is connected and ready */
  isConnected: boolean
  /** Whether the WebSocket is currently connecting */
  isConnecting: boolean
  /** Whether the WebSocket is reconnecting after a disconnect */
  isReconnecting: boolean
  /** Connection error if any */
  error: Error | null
  /** The WebSocket client ID (derived from user email) */
  clientId: string
  /** The WebSocket client instance */
  client: WebSocketClient | null
  /** Manually disconnect the WebSocket */
  disconnect: () => void
  /** Manually reconnect the WebSocket */
  reconnect: () => Promise<void>
  /** Subscribe to a channel */
  subscribe: (channel: string) => void
  /** Unsubscribe from a channel */
  unsubscribe: (channel: string) => void
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

/**
 * Hash an email address to create a stable client ID.
 * Uses a simple hash function - not cryptographically secure but sufficient for client IDs.
 */
function hashEmail(email: string): string {
  let hash = 0
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32bit integer
  }
  return `client_${Math.abs(hash).toString(16)}`
}

interface WebSocketProviderProps {
  /** User's email address for deriving client ID */
  userEmail: string
  children: ReactNode
}

/**
 * Provider component that establishes and manages the WebSocket connection.
 * Should be rendered after user authentication is confirmed.
 *
 * @example
 * ```tsx
 * // In your authenticated layout:
 * <WebSocketProvider userEmail={user.email}>
 *   <YourApp />
 * </WebSocketProvider>
 * ```
 */
export function WebSocketProvider({ userEmail, children }: WebSocketProviderProps) {
  // Derive a stable client ID from the user's email
  const clientId = useMemo(() => hashEmail(userEmail), [userEmail])

  // Initialize the WebSocket connection
  const {
    connectionState,
    isConnected,
    isConnecting,
    isReconnecting,
    error,
    disconnect,
    reconnect,
    subscribe,
    unsubscribe,
    client,
  } = useWebSocket(clientId)

  const value = useMemo(
    () => ({
      connectionState,
      isConnected,
      isConnecting,
      isReconnecting,
      error,
      clientId,
      client,
      disconnect,
      reconnect,
      subscribe,
      unsubscribe,
    }),
    [
      connectionState,
      isConnected,
      isConnecting,
      isReconnecting,
      error,
      clientId,
      client,
      disconnect,
      reconnect,
      subscribe,
      unsubscribe,
    ]
  )

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}

/**
 * Hook to access the WebSocket context.
 * Must be used within a WebSocketProvider.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { isConnected, clientId } = useWebSocketContext()
 *
 *   if (!isConnected) {
 *     return <div>Connecting...</div>
 *   }
 *
 *   return <div>Connected as {clientId}</div>
 * }
 * ```
 */
export function useWebSocketContext(): WebSocketContextType {
  const context = useContext(WebSocketContext)
  if (context === undefined) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider')
  }
  return context
}

/**
 * Hook to check if WebSocket is ready for use.
 * Returns true only when connected.
 */
export function useWebSocketReady(): boolean {
  const { isConnected } = useWebSocketContext()
  return isConnected
}
