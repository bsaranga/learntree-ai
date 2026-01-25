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
  // Server → Client (chat streaming)
  | 'chat_stream_start'
  | 'chat_stream_chunk'
  | 'chat_stream_end'
  | 'chat_stream_error'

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
  user_id: string // Authenticated user ID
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

// Chat Streaming Messages (Server → Client)

export interface WSChatStreamStart extends WSMessageBase {
  type: 'chat_stream_start'
  operation_id: string
  conversation_id: string
  message_id: string // Pre-allocated ID for the assistant message
}

export interface WSChatStreamChunk extends WSMessageBase {
  type: 'chat_stream_chunk'
  operation_id: string
  content: string // Token or partial content
  sequence: number // Chunk sequence number for ordering/deduplication
}

export interface WSChatStreamEnd extends WSMessageBase {
  type: 'chat_stream_end'
  operation_id: string
  message_id: string
  final_content: string // Complete message content
}

export interface WSChatStreamError extends WSMessageBase {
  type: 'chat_stream_error'
  operation_id: string
  code: string // "timeout", "llm_error", "internal_error"
  message: string
  recoverable: boolean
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
  | WSChatStreamStart
  | WSChatStreamChunk
  | WSChatStreamEnd
  | WSChatStreamError

export type WSClientMessage = WSPing | WSSubscribe | WSUnsubscribe

// Connection state
export type WSConnectionState = 'connecting' | 'connected' | 'disconnected' | 'reconnecting'

// Event handler types
export type WSMessageHandler<T extends WSServerMessage = WSServerMessage> = (message: T) => void
export type WSConnectionHandler = (state: WSConnectionState) => void
export type WSErrorHandler = (error: Event | Error) => void
