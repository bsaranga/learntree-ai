/**
 * WebSocket client for bi-directional real-time communication with the LLM service.
 */

import conf from '@/config'
import type {
  WSConnectionState,
  WSServerMessage,
  WSClientMessage,
  WSMessageHandler,
  WSConnectionHandler,
  WSErrorHandler,
  WSMessageType,
  WSNotification,
  WSProgress,
  WSDataUpdate,
  WSError,
  WSConnected,
  WSSubscribed,
  WSUnsubscribed,
  WSChatStreamStart,
  WSChatStreamChunk,
  WSChatStreamEnd,
  WSChatStreamError,
} from './websocket-types'

export interface WebSocketClientOptions {
  /** Client identifier (user ID or session ID) */
  clientId: string
  /** Optional authentication token */
  token?: string
  /** Auto-reconnect on disconnect (default: true) */
  autoReconnect?: boolean
  /** Reconnect delay in ms (default: 1000) */
  reconnectDelay?: number
  /** Max reconnect attempts (default: 5) */
  maxReconnectAttempts?: number
  /** Heartbeat interval in ms (default: 30000) */
  heartbeatInterval?: number
}

type MessageTypeHandler = {
  notification: WSMessageHandler<WSNotification>
  progress: WSMessageHandler<WSProgress>
  data_update: WSMessageHandler<WSDataUpdate>
  error: WSMessageHandler<WSError>
  connected: WSMessageHandler<WSConnected>
  subscribed: WSMessageHandler<WSSubscribed>
  unsubscribed: WSMessageHandler<WSUnsubscribed>
  chat_stream_start: WSMessageHandler<WSChatStreamStart>
  chat_stream_chunk: WSMessageHandler<WSChatStreamChunk>
  chat_stream_end: WSMessageHandler<WSChatStreamEnd>
  chat_stream_error: WSMessageHandler<WSChatStreamError>
}

export class WebSocketClient {
  private ws: WebSocket | null = null
  private options: Required<WebSocketClientOptions>
  private connectionState: WSConnectionState = 'disconnected'
  private reconnectAttempts = 0
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private heartbeatTimeout: ReturnType<typeof setTimeout> | null = null
  private subscriptions = new Set<string>()

  // Event handlers
  private messageHandlers = new Map<WSMessageType, Set<WSMessageHandler>>()
  private connectionHandlers = new Set<WSConnectionHandler>()
  private errorHandlers = new Set<WSErrorHandler>()

  constructor(options: WebSocketClientOptions) {
    this.options = {
      autoReconnect: true,
      reconnectDelay: 1000,
      maxReconnectAttempts: 5,
      heartbeatInterval: 30000,
      token: '',
      ...options,
    }
  }

  /** Get current connection state */
  get state(): WSConnectionState {
    return this.connectionState
  }

  /** Check if connected */
  get isConnected(): boolean {
    return this.connectionState === 'connected'
  }

  /** Get client ID */
  get clientId(): string {
    return this.options.clientId
  }

  /** Get current subscriptions */
  get channels(): string[] {
    return Array.from(this.subscriptions)
  }

  /** Connect to the WebSocket server */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) {
      return
    }

    this.setConnectionState('connecting')

    const baseUrl = conf.ApiBaseUrl.replace(/^http/, 'ws')
    let url = `${baseUrl}/ws/${this.options.clientId}`
    if (this.options.token) {
      url += `?access_token=${encodeURIComponent(this.options.token)}`
    }

    try {
      this.ws = new WebSocket(url)
      this.setupEventHandlers()
    } catch (error) {
      this.handleError(error instanceof Error ? error : new Error('Failed to create WebSocket'))
      this.scheduleReconnect()
    }
  }

  /** Disconnect from the WebSocket server */
  disconnect(): void {
    this.clearTimers()
    this.reconnectAttempts = 0
    this.subscriptions.clear()

    if (this.ws) {
      this.ws.onclose = null // Prevent reconnect on intentional close
      this.ws.close(1000, 'Client disconnected')
      this.ws = null
    }

    this.setConnectionState('disconnected')
  }

  /** Subscribe to a channel for targeted messages */
  subscribe(channel: string): void {
    if (!channel) return

    this.subscriptions.add(channel)

    if (this.isConnected) {
      this.send({ type: 'subscribe', channel })
    }
  }

  /** Unsubscribe from a channel */
  unsubscribe(channel: string): void {
    if (!channel) return

    this.subscriptions.delete(channel)

    if (this.isConnected) {
      this.send({ type: 'unsubscribe', channel })
    }
  }

  /** Send a ping to keep the connection alive */
  ping(): void {
    if (this.isConnected) {
      this.send({ type: 'ping' })
    }
  }

  /** Add a message handler for a specific message type */
  on<T extends keyof MessageTypeHandler>(
    type: T,
    handler: MessageTypeHandler[T]
  ): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, new Set())
    }
    this.messageHandlers.get(type)!.add(handler as WSMessageHandler)

    // Return unsubscribe function
    return () => {
      this.messageHandlers.get(type)?.delete(handler as WSMessageHandler)
    }
  }

  /** Add a handler for all messages */
  onMessage(handler: WSMessageHandler): () => void {
    // Add handler to all message types
    const types: WSMessageType[] = [
      'notification',
      'progress',
      'data_update',
      'error',
      'connected',
      'pong',
      'subscribed',
      'unsubscribed',
      'chat_stream_start',
      'chat_stream_chunk',
      'chat_stream_end',
      'chat_stream_error',
    ]

    const unsubscribes = types.map((type) => {
      if (!this.messageHandlers.has(type)) {
        this.messageHandlers.set(type, new Set())
      }
      this.messageHandlers.get(type)!.add(handler)
      return () => this.messageHandlers.get(type)?.delete(handler)
    })

    return () => unsubscribes.forEach((unsub) => unsub())
  }

  /** Add a connection state change handler */
  onConnectionChange(handler: WSConnectionHandler): () => void {
    this.connectionHandlers.add(handler)
    return () => this.connectionHandlers.delete(handler)
  }

  /** Add an error handler */
  onError(handler: WSErrorHandler): () => void {
    this.errorHandlers.add(handler)
    return () => this.errorHandlers.delete(handler)
  }

  // Private methods

  private setupEventHandlers(): void {
    if (!this.ws) return

    this.ws.onopen = () => {
      this.reconnectAttempts = 0
      this.setConnectionState('connected')
      this.startHeartbeat()

      // Resubscribe to channels
      this.subscriptions.forEach((channel) => {
        this.send({ type: 'subscribe', channel })
      })
    }

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as WSServerMessage
        this.handleMessage(message)
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error)
      }
    }

    this.ws.onclose = (event) => {
      this.clearTimers()

      if (event.code !== 1000) {
        // Abnormal closure
        console.warn(`WebSocket closed abnormally: code=${event.code}, reason=${event.reason}`)
        this.scheduleReconnect()
      } else {
        this.setConnectionState('disconnected')
      }
    }

    this.ws.onerror = (error) => {
      this.handleError(error)
    }
  }

  private send(message: WSClientMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    }
  }

  private handleMessage(message: WSServerMessage): void {
    const handlers = this.messageHandlers.get(message.type)
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(message)
        } catch (error) {
          console.error('Error in WebSocket message handler:', error)
        }
      })
    }
  }

  private handleError(error: Event | Error): void {
    this.errorHandlers.forEach((handler) => {
      try {
        handler(error)
      } catch (e) {
        console.error('Error in WebSocket error handler:', e)
      }
    })
  }

  private setConnectionState(state: WSConnectionState): void {
    if (this.connectionState !== state) {
      this.connectionState = state
      this.connectionHandlers.forEach((handler) => {
        try {
          handler(state)
        } catch (error) {
          console.error('Error in connection state handler:', error)
        }
      })
    }
  }

  private startHeartbeat(): void {
    this.clearHeartbeat()
    this.heartbeatTimeout = setInterval(() => {
      this.ping()
    }, this.options.heartbeatInterval)
  }

  private clearHeartbeat(): void {
    if (this.heartbeatTimeout) {
      clearInterval(this.heartbeatTimeout)
      this.heartbeatTimeout = null
    }
  }

  private scheduleReconnect(): void {
    if (!this.options.autoReconnect) {
      this.setConnectionState('disconnected')
      return
    }

    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached')
      this.setConnectionState('disconnected')
      return
    }

    this.setConnectionState('reconnecting')
    this.reconnectAttempts++

    const delay = this.options.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
    console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.options.maxReconnectAttempts})`)

    this.reconnectTimeout = setTimeout(() => {
      this.connect()
    }, delay)
  }

  private clearTimers(): void {
    this.clearHeartbeat()
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
  }
}

// Singleton instance for app-wide use
let wsClient: WebSocketClient | null = null

/**
 * Get or create the global WebSocket client instance.
 * @param clientId - Client identifier (required on first call)
 * @param token - Optional authentication token
 */
export function getWebSocketClient(clientId?: string, token?: string): WebSocketClient {
  if (!wsClient) {
    if (!clientId) {
      throw new Error('clientId is required when creating WebSocket client')
    }
    wsClient = new WebSocketClient({ clientId, token })
  }
  return wsClient
}

/**
 * Create a new WebSocket client instance (not the singleton).
 * Use this when you need a separate connection.
 */
export function createWebSocketClient(options: WebSocketClientOptions): WebSocketClient {
  return new WebSocketClient(options)
}

/**
 * Disconnect and clear the global WebSocket client.
 */
export function disconnectWebSocketClient(): void {
  if (wsClient) {
    wsClient.disconnect()
    wsClient = null
  }
}

/**
 * Reset the global WebSocket client (disconnect and clear without reconnect).
 * Use this before creating a new client with a fresh token.
 */
export function resetWebSocketClient(): void {
  if (wsClient) {
    wsClient.disconnect()
    wsClient = null
  }
}
