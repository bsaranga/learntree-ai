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
  WSChatStreamStart,
  WSChatStreamChunk,
  WSChatStreamEnd,
  WSChatStreamError,
} from './websocket-types'
import { getWebSocketToken, type WebSocketTokenData } from '@/lib/api/auth'

// Clock skew buffer in seconds - refresh this many seconds before actual expiry
const CLOCK_SKEW_BUFFER_SECONDS = 5

/**
 * Hook to manage the global WebSocket connection.
 * Automatically fetches a short-lived token and connects on mount.
 * Tokens are refreshed based on their actual expiry time (minus clock skew buffer).
 */
export function useWebSocket(clientId: string) {
  const [connectionState, setConnectionState] = useState<WSConnectionState>('disconnected')
  const [error, setError] = useState<Error | null>(null)
  const clientRef = useRef<WebSocketClient | null>(null)
  const isConnectingRef = useRef(false)
  const tokenRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tokenDataRef = useRef<WebSocketTokenData | null>(null)

  const scheduleTokenRefresh = useCallback((tokenData: WebSocketTokenData) => {
    // Clear any existing timer
    if (tokenRefreshTimerRef.current) {
      clearTimeout(tokenRefreshTimerRef.current)
      tokenRefreshTimerRef.current = null
    }

    // Calculate time until refresh (expiry - clock skew buffer)
    const now = Date.now()
    const expiryTime = tokenData.expiresAt.getTime()
    const bufferMs = CLOCK_SKEW_BUFFER_SECONDS * 1000
    const refreshTime = expiryTime - bufferMs
    const timeUntilRefresh = Math.max(0, refreshTime - now)

    console.log(`WebSocket token expires in ${tokenData.expiresInSeconds}s, refreshing in ${(timeUntilRefresh / 1000).toFixed(1)}s`)

    // Schedule the next refresh
    tokenRefreshTimerRef.current = setTimeout(async () => {
      console.log('Proactively refreshing WebSocket token')
      try {
        await connectWithToken()
      } catch (err) {
        console.error('Failed to refresh WebSocket token:', err)
        // Retry after a short delay if refresh fails
        setTimeout(() => connectWithToken(), 2000)
      }
    }, timeUntilRefresh)
  }, [])

  const connectWithToken = useCallback(async () => {
    if (isConnectingRef.current) return
    isConnectingRef.current = true

    try {
      // Fetch a short-lived WebSocket token with expiry information
      const tokenData = await getWebSocketToken()
      tokenDataRef.current = tokenData

      if (!tokenData.token) {
        throw new Error('No WebSocket token received')
      }

      // Reset and recreate the client with the new token
      resetWebSocketClient()
      const client = getWebSocketClient(clientId, tokenData.token)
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

      // Schedule the next token refresh based on actual expiry
      scheduleTokenRefresh(tokenData)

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
  }, [clientId, scheduleTokenRefresh])

  // Initial connection on mount
  useEffect(() => {
    let cleanup: (() => void) | undefined

    connectWithToken().then((cleanupFn) => {
      cleanup = cleanupFn
    })

    return () => {
      cleanup?.()
      if (tokenRefreshTimerRef.current) {
        clearTimeout(tokenRefreshTimerRef.current)
      }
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

// ==================== CHAT STREAMING HOOKS ====================

/**
 * Hook to listen for chat stream start messages.
 * Optionally filter by operation ID.
 */
export function useChatStreamStart(
  handler: (message: WSChatStreamStart) => void,
  operationId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('chat_stream_start', (msg) => {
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
 * Hook to listen for chat stream chunk messages.
 * Optionally filter by operation ID.
 */
export function useChatStreamChunk(
  handler: (message: WSChatStreamChunk) => void,
  operationId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('chat_stream_chunk', (msg) => {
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
 * Hook to listen for chat stream end messages.
 * Optionally filter by operation ID.
 */
export function useChatStreamEnd(
  handler: (message: WSChatStreamEnd) => void,
  operationId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('chat_stream_end', (msg) => {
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
 * Hook to listen for chat stream error messages.
 * Optionally filter by operation ID.
 */
export function useChatStreamError(
  handler: (message: WSChatStreamError) => void,
  operationId?: string
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    try {
      const client = getWebSocketClient()
      return client.on('chat_stream_error', (msg) => {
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
 * State for a streaming chat message.
 */
export interface StreamingMessage {
  id: string
  content: string
  isStreaming: boolean
  timestamp: string
}

/**
 * Hook to track chat streaming state for a specific operation.
 * Provides the accumulated content and streaming status.
 */
export function useChatStreaming() {
  const [streamingMessage, setStreamingMessage] = useState<StreamingMessage | null>(null)
  const [error, setError] = useState<{ code: string; message: string; recoverable: boolean } | null>(null)
  const contentRef = useRef<string>('')

  const handleStreamStart = useCallback((msg: WSChatStreamStart) => {
    const now = new Date()
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    contentRef.current = ''
    setStreamingMessage({
      id: msg.message_id,
      content: '',
      isStreaming: true,
      timestamp,
    })
    setError(null)
  }, [])

  const handleStreamChunk = useCallback((msg: WSChatStreamChunk) => {
    contentRef.current += msg.content
    setStreamingMessage((prev) => {
      if (!prev) return null
      return {
        ...prev,
        content: contentRef.current,
      }
    })
  }, [])

  const handleStreamEnd = useCallback((msg: WSChatStreamEnd) => {
    setStreamingMessage((prev) => {
      if (!prev) return null
      return {
        ...prev,
        id: msg.message_id,
        content: msg.final_content,
        isStreaming: false,
      }
    })
  }, [])

  const handleStreamError = useCallback((msg: WSChatStreamError) => {
    setError({
      code: msg.code,
      message: msg.message,
      recoverable: msg.recoverable,
    })
    setStreamingMessage(null)
  }, [])

  // Subscribe to all chat stream events
  useChatStreamStart(handleStreamStart)
  useChatStreamChunk(handleStreamChunk)
  useChatStreamEnd(handleStreamEnd)
  useChatStreamError(handleStreamError)

  const reset = useCallback(() => {
    setStreamingMessage(null)
    setError(null)
    contentRef.current = ''
  }, [])

  return {
    streamingMessage,
    isStreaming: streamingMessage?.isStreaming ?? false,
    error,
    reset,
  }
}
