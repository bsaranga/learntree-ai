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
  conversationKeys,
  type AddMessageRequest,
  type MessageResponse,
  type InitializeRootConversationResponse,
  type InitializeNodeConversationResponse,
  type ConversationResponse,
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
} from './websocket-hooks'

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
} from './websocket-types'

// Export types
export type { paths, components } from './types.gen'
