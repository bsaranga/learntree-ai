// Export client
export { llmServiceClient, LLMServiceError } from './client'

// Export guardrail hooks and types
export { useValidatePrompt, type GuardrailRequest, type GuardrailResponse } from './guardrail'

// Export concept graph hooks and types
export {
  useCreateConceptGraph,
  useConceptGraph,
  useGraphData,
  useInitializeSubGraph,
  useExpandConcept,
  usePeekConcept,
  usePeekEdge,
  conceptGraphKeys,
  type ConceptGraphRequest,
  type ConceptGraphResponse,
  type GraphDataResponse,
  type ConceptNode,
  type PeekEdgeRequest,
} from './concept-graphs'

// Export conversation hooks and types
export {
  useInitializeRootConversation,
  useInitializeNodeConversation,
  useAddMessageToRootConversation,
  useAddMessageToNodeConversation,
  useSendRootChat,
  useSendNodeChat,
  conversationKeys,
  type AddMessageRequest,
  type MessageResponse,
  type InitializeRootConversationResponse,
  type InitializeNodeConversationResponse,
  type ConversationResponse,
  type RootChatRequest,
  type NodeChatRequest,
  type ChatOperationResponse,
} from './conversations'

// Export WebSocket client and utilities
export {
  WebSocketClient,
  getWebSocketClient,
  createWebSocketClient,
  disconnectWebSocketClient,
  resetWebSocketClient,
  type WebSocketClientOptions,
} from './websocket-client'

// Export WebSocket hooks
export {
  useWebSocket,
  useWebSocketClient,
  useWebSocketMessages,
  useWebSocketNotifications,
  useWebSocketProgress,
  useWebSocketDataUpdates,
  useWebSocketErrors,
  useOperationProgress,
  useWebSocketChannel,
  useNotificationQueue,
  useChatStreamStart,
  useChatStreamChunk,
  useChatStreamEnd,
  useChatStreamError,
  useChatStreaming,
  type StreamingMessage,
} from './websocket-hooks'

// Export WebSocket context
export {
  WebSocketProvider,
  useWebSocketContext,
  useWebSocketReady,
} from './websocket-context'

// Export WebSocket types
export type {
  WSMessageType,
  NotificationLevel,
  WSMessageBase,
  WSConnected,
  WSNotification,
  WSProgress,
  WSDataUpdate,
  WSError,
  WSPong,
  WSSubscribed,
  WSUnsubscribed,
  WSPing,
  WSSubscribe,
  WSUnsubscribe,
  WSServerMessage,
  WSClientMessage,
  WSConnectionState,
  WSMessageHandler,
  WSConnectionHandler,
  WSErrorHandler,
  WSChatStreamStart,
  WSChatStreamChunk,
  WSChatStreamEnd,
  WSChatStreamError,
} from './websocket-types'

// Export types
export type { paths, components } from './types.gen'
