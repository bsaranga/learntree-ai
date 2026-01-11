/**
 * WebSocket message types for bi-directional communication with the LLM service.
 * These types mirror the backend schemas in llm_service/app/schemas/websocket.py
 */

// Message types
export type WSMessageType =
  // Server → Client
  | 'notification'
  | 'progress'
  | 'data_update'
  | 'error'
  | 'connected'
  // Client → Server
  | 'subscribe'
  | 'unsubscribe'
  | 'ping'
  // Server → Client (responses)
  | 'pong'
  | 'subscribed'
  | 'unsubscribed'

// Notification severity levels
export type NotificationLevel = 'info' | 'success' | 'warning' | 'error'

// Base message structure
export interface WSMessageBase {
  type: WSMessageType
  timestamp?: string
  correlation_id?: string
}

// Server → Client messages

export interface WSConnected extends WSMessageBase {
  type: 'connected'
  client_id: string
  server_time?: string
}

export interface WSNotification extends WSMessageBase {
  type: 'notification'
  level: NotificationLevel
  title?: string
  message: string
}

export interface WSProgress extends WSMessageBase {
  type: 'progress'
  operation_id: string
  operation_name: string
  progress: number // 0-100
  status: 'in_progress' | 'completed' | 'failed'
  details?: string
}

export interface WSDataUpdate extends WSMessageBase {
  type: 'data_update'
  resource_type: string // e.g., "concept_map", "node", "edge"
  resource_id: string
  action: 'created' | 'updated' | 'deleted'
  data?: Record<string, unknown>
}

export interface WSError extends WSMessageBase {
  type: 'error'
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface WSPong extends WSMessageBase {
  type: 'pong'
}

export interface WSSubscribed extends WSMessageBase {
  type: 'subscribed'
  channel: string
}

export interface WSUnsubscribed extends WSMessageBase {
  type: 'unsubscribed'
  channel: string
}

// Client → Server messages

export interface WSPing extends WSMessageBase {
  type: 'ping'
}

export interface WSSubscribe extends WSMessageBase {
  type: 'subscribe'
  channel: string
}

export interface WSUnsubscribe extends WSMessageBase {
  type: 'unsubscribe'
  channel: string
}

// Union types for all messages
export type WSServerMessage =
  | WSConnected
  | WSNotification
  | WSProgress
  | WSDataUpdate
  | WSError
  | WSPong
  | WSSubscribed
  | WSUnsubscribed

export type WSClientMessage = WSPing | WSSubscribe | WSUnsubscribe

// Connection state
export type WSConnectionState = 'connecting' | 'connected' | 'disconnected' | 'reconnecting'

// Event handler types
export type WSMessageHandler<T extends WSServerMessage = WSServerMessage> = (message: T) => void
export type WSConnectionHandler = (state: WSConnectionState) => void
export type WSErrorHandler = (error: Event | Error) => void
