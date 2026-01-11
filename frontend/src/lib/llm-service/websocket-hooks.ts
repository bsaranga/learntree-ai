/**
 * React hooks for WebSocket integration with the LLM service.
 */

import { useEffect, useState, useCallback, useRef } from 'react'
import {
  WebSocketClient,
  type WebSocketClientOptions,
  getWebSocketClient,
  createWebSocketClient,
  disconnectWebSocketClient,
  resetWebSocketClient,
} from './websocket-client'
import type {
  WSConnectionState,
  WSServerMessage,
  WSNotification,
  WSProgress,
  WSDataUpdate,
  WSError,
} from './websocket-types'
import { getWebSocketToken } from '@/lib/api/auth'

/**
 * Hook to manage the global WebSocket connection.
 * Automatically fetches a short-lived token and connects on mount.
 */
export function useWebSocket(clientId: string) {
  const [connectionState, setConnectionState] = useState<WSConnectionState>('disconnected')
  const [error, setError] = useState<Error | null>(null)
  const clientRef = useRef<WebSocketClient | null>(null)
  const isConnectingRef = useRef(false)

  const connectWithToken = useCallback(async () => {
    if (isConnectingRef.current) return
    isConnectingRef.current = true

    try {
      // Fetch a short-lived WebSocket token
      const token = await getWebSocketToken()

      // Reset and recreate the client with the new token
      resetWebSocketClient()
      const client = getWebSocketClient(clientId, token!)
      clientRef.current = client

      const unsubConnect = client.onConnectionChange((state) => {
        setConnectionState(state)
        if (state === 'connected') {
          setError(null)
        }
      })

      const unsubError = client.onError((err) => {
        setError(err instanceof Error ? err : new Error('WebSocket error'))
      })

      client.connect()

      // Store cleanup functions
      clientRef.current = client
      return () => {
        unsubConnect()
        unsubError()
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to get WebSocket token'))
      setConnectionState('disconnected')
    } finally {
      isConnectingRef.current = false
    }
  }, [clientId])

  useEffect(() => {
    let cleanup: (() => void) | undefined

    connectWithToken().then((cleanupFn) => {
      cleanup = cleanupFn
    })

    return () => {
      cleanup?.()
    }
  }, [connectWithToken])

  const disconnect = useCallback(() => {
    disconnectWebSocketClient()
    setConnectionState('disconnected')
  }, [])

  const reconnect = useCallback(async () => {
    // Get a fresh token and reconnect
    await connectWithToken()
  }, [connectWithToken])

  const subscribe = useCallback((channel: string) => {
    clientRef.current?.subscribe(channel)
  }, [])

  const unsubscribe = useCallback((channel: string) => {
    clientRef.current?.unsubscribe(channel)
  }, [])

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    isConnecting: connectionState === 'connecting',
    isReconnecting: connectionState === 'reconnecting',
    error,
    disconnect,
    reconnect,
    subscribe,
    unsubscribe,
    client: clientRef.current,
  }
}

/**
 * Hook to create an isolated WebSocket connection (not the singleton).
 * Useful when you need a separate connection for a specific component.
 */
export function useWebSocketClient(options: WebSocketClientOptions) {
  const [connectionState, setConnectionState] = useState<WSConnectionState>('disconnected')
  const [error, setError] = useState<Error | null>(null)
  const clientRef = useRef<WebSocketClient | null>(null)

  useEffect(() => {
    const client = createWebSocketClient(options)
    clientRef.current = client

    const unsubConnect = client.onConnectionChange(setConnectionState)
    const unsubError = client.onError((err) => {
      setError(err instanceof Error ? err : new Error('WebSocket error'))
    })

    client.connect()

    return () => {
      unsubConnect()
      unsubError()
      client.disconnect()
    }
  }, [options.clientId, options.token])

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    error,
    client: clientRef.current,
  }
}

/**
 * Hook to listen for all WebSocket messages.
 */
export function useWebSocketMessages(handler: (message: WSServerMessage) => void) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.onMessage((msg) => handlerRef.current(msg))
    } catch {
      // Client not initialized yet
      return undefined
    }
  }, [])
}

/**
 * Hook to listen for notification messages.
 */
export function useWebSocketNotifications(handler: (notification: WSNotification) => void) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('notification', (msg) => handlerRef.current(msg))
    } catch {
      return undefined
    }
  }, [])
}

/**
 * Hook to listen for progress updates.
 * Optionally filter by operation ID.
 */
export function useWebSocketProgress(
  handler: (progress: WSProgress) => void,
  operationId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('progress', (msg) => {
        if (!operationId || msg.operation_id === operationId) {
          handlerRef.current(msg)
        }
      })
    } catch {
      return undefined
    }
  }, [operationId])
}

/**
 * Hook to listen for data updates.
 * Optionally filter by resource type and/or ID.
 */
export function useWebSocketDataUpdates(
  handler: (update: WSDataUpdate) => void,
  resourceType?: string,
  resourceId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('data_update', (msg) => {
        const matchesType = !resourceType || msg.resource_type === resourceType
        const matchesId = !resourceId || msg.resource_id === resourceId
        if (matchesType && matchesId) {
          handlerRef.current(msg)
        }
      })
    } catch {
      return undefined
    }
  }, [resourceType, resourceId])
}

/**
 * Hook to listen for WebSocket errors.
 */
export function useWebSocketErrors(handler: (error: WSError) => void) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('error', (msg) => handlerRef.current(msg))
    } catch {
      return undefined
    }
  }, [])
}

/**
 * Hook to track progress of a specific operation.
 * Returns the current progress state.
 */
export function useOperationProgress(operationId: string) {
  const [progress, setProgress] = useState<WSProgress | null>(null)

  useWebSocketProgress((p) => setProgress(p), operationId)

  return {
    progress,
    percentage: progress?.progress ?? 0,
    status: progress?.status ?? 'pending',
    isInProgress: progress?.status === 'in_progress',
    isCompleted: progress?.status === 'completed',
    isFailed: progress?.status === 'failed',
    details: progress?.details,
  }
}

/**
 * Hook to subscribe to a channel and receive targeted messages.
 */
export function useWebSocketChannel(channel: string) {
  const [isSubscribed, setIsSubscribed] = useState(false)

  useEffect(() => {
    try {
      const client = getWebSocketClient()

      // Subscribe to channel
      client.subscribe(channel)

      // Listen for subscription confirmation
      const unsubscribe = client.on('subscribed', (msg) => {
        if (msg.channel === channel) {
          setIsSubscribed(true)
        }
      })

      const unsubUnsub = client.on('unsubscribed', (msg) => {
        if (msg.channel === channel) {
          setIsSubscribed(false)
        }
      })

      return () => {
        unsubscribe()
        unsubUnsub()
        client.unsubscribe(channel)
      }
    } catch {
      return undefined
    }
  }, [channel])

  return { isSubscribed }
}

/**
 * Hook to collect notifications with automatic dismissal.
 */
export function useNotificationQueue(maxNotifications = 5, autoDismissMs = 5000) {
  const [notifications, setNotifications] = useState<WSNotification[]>([])

  useWebSocketNotifications((notification) => {
    setNotifications((prev) => {
      const updated = [notification, ...prev].slice(0, maxNotifications)
      return updated
    })

    // Auto dismiss
    if (autoDismissMs > 0) {
      setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((n) => n.timestamp !== notification.timestamp)
        )
      }, autoDismissMs)
    }
  })

  const dismiss = useCallback((notification: WSNotification) => {
    setNotifications((prev) =>
      prev.filter((n) => n.timestamp !== notification.timestamp)
    )
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  return { notifications, dismiss, clearAll }
}
