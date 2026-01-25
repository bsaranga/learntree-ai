import { useMutation, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import type { components } from './types.gen'

// Type aliases from generated types
type AddMessageRequest = components['schemas']['AddMessageRequest']
type MessageResponse = components['schemas']['MessageResponse']
type InitializeRootConversationRequest = components['schemas']['InitializeRootConversationRequest']
type InitializeRootConversationResponse = components['schemas']['InitializeRootConversationResponse']
type InitializeNodeConversationResponse = components['schemas']['InitializeNodeConversationResponse']
type ConversationResponse = components['schemas']['ConversationResponse']
type RootChatRequest = components['schemas']['RootChatRequest']
type NodeChatRequest = components['schemas']['NodeChatRequest']
type ChatOperationResponse = components['schemas']['ChatOperationResponse']

// Query key factory
export const conversationKeys = {
  all: ['conversations'] as const,
  byConceptGraph: (conceptGraphId: string) =>
    [...conversationKeys.all, 'conceptGraph', conceptGraphId] as const,
  root: (conceptGraphId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'root'] as const,
  rootMessages: (conceptGraphId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'root', 'messages'] as const,
  node: (conceptGraphId: string, nodeId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'node', nodeId] as const,
  nodeMessages: (conceptGraphId: string, nodeId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'node', nodeId, 'messages'] as const,
}

/**
 * Initialize or retrieve the root conversation for a concept graph.
 * This is an idempotent operation:
 * - If no conversation exists: creates it with the initial prompt as message seq=0
 * - If conversation exists: returns it with all existing messages
 *
 * @param conceptGraphId - The concept graph ID
 * @param initialPrompt - The initial user prompt (only used when creating)
 * @param options - Optional configuration including abort signal
 * @returns Promise<InitializeRootConversationResponse>
 */
async function initializeRootConversation(
  conceptGraphId: string,
  initialPrompt: string,
  options?: { signal?: AbortSignal }
): Promise<InitializeRootConversationResponse> {
  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/root/initialize` as '/api/llm/conversations/{concept_graph_id}/root/initialize',
    { initial_prompt: initialPrompt } as InitializeRootConversationRequest,
    undefined,
    { signal: options?.signal }
  )
}

/**
 * React Query hook for initializing the root conversation.
 * Returns the conversation and all messages (creates if needed).
 *
 * @param conceptGraphId - The concept graph ID
 */
export function useInitializeRootConversation(conceptGraphId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ initialPrompt, signal }: { initialPrompt: string; signal?: AbortSignal }) =>
      initializeRootConversation(conceptGraphId, initialPrompt, { signal }),
    onSuccess: (data) => {
      // Cache the conversation data
      queryClient.setQueryData(conversationKeys.root(conceptGraphId), data)
    },
  })
}

/**
 * Initialize or retrieve a node conversation for a concept graph.
 * This is an idempotent operation:
 * - If no conversation exists: creates it (empty)
 * - If conversation exists: returns it with all existing messages
 *
 * @param conceptGraphId - The concept graph ID
 * @param nodeId - The node ID within the concept graph
 * @returns Promise<InitializeNodeConversationResponse>
 */
async function initializeNodeConversation(
  conceptGraphId: string,
  nodeId: string
): Promise<InitializeNodeConversationResponse> {
  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/nodes/${nodeId}/initialize` as '/api/llm/conversations/{concept_graph_id}/nodes/{cg_node_id}/initialize',
    {}
  )
}

/**
 * React Query hook for initializing a node conversation.
 * Returns the conversation and all messages (creates if needed).
 *
 * @param conceptGraphId - The concept graph ID
 */
export function useInitializeNodeConversation(conceptGraphId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (nodeId: string) =>
      initializeNodeConversation(conceptGraphId, nodeId),
    onSuccess: (data, nodeId) => {
      // Cache the conversation data
      queryClient.setQueryData(conversationKeys.node(conceptGraphId, nodeId), data)
    },
  })
}

/**
 * Add a message to the root conversation of a concept graph.
 * Creates the root conversation if it doesn't exist.
 *
 * @param conceptGraphId - The concept graph ID
 * @param request - The message to add
 * @returns Promise<MessageResponse> - The created message
 */
async function addMessageToRootConversation(
  conceptGraphId: string,
  request: AddMessageRequest
): Promise<MessageResponse> {
  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/messages` as '/api/llm/conversations/{concept_graph_id}/messages',
    request
  )
}

/**
 * React Query hook for adding a message to the root conversation.
 *
 * @param conceptGraphId - The concept graph ID
 */
export function useAddMessageToRootConversation(conceptGraphId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: AddMessageRequest) =>
      addMessageToRootConversation(conceptGraphId, request),
    onSuccess: () => {
      // Invalidate messages cache for this conversation
      queryClient.invalidateQueries({
        queryKey: conversationKeys.rootMessages(conceptGraphId),
      })
    },
  })
}

/**
 * Add a message to a node-specific conversation.
 * Creates the node conversation if it doesn't exist.
 *
 * @param conceptGraphId - The concept graph ID
 * @param cgNodeId - The node ID within the concept graph
 * @param request - The message to add
 * @param nodeTitle - Optional title for the conversation (used when creating)
 * @returns Promise<MessageResponse> - The created message
 */
async function addMessageToNodeConversation(
  conceptGraphId: string,
  cgNodeId: string,
  request: AddMessageRequest,
): Promise<MessageResponse> {

  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/nodes/${cgNodeId}/messages` as '/api/llm/conversations/{concept_graph_id}/nodes/{cg_node_id}/messages',
    request
  )
}

/**
 * React Query hook for adding a message to a node conversation.
 *
 * @param conceptGraphId - The concept graph ID
 * @param cgNodeId - The node ID within the concept graph
 */
export function useAddMessageToNodeConversation(
  conceptGraphId: string,
  cgNodeId: string
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      request,
    }: {
      request: AddMessageRequest
    }) => addMessageToNodeConversation(conceptGraphId, cgNodeId, request),
    onSuccess: () => {
      // Invalidate messages cache for this node conversation
      queryClient.invalidateQueries({
        queryKey: conversationKeys.nodeMessages(conceptGraphId, cgNodeId),
      })
    },
  })
}

// ==================== CHAT STREAMING ====================

/**
 * Send a chat message to the root conversation with streaming response via WebSocket.
 * The response streams via WebSocket, this function returns operation tracking info.
 *
 * @param conceptGraphId - The concept graph ID
 * @param wsClientId - The WebSocket client ID for streaming
 * @param content - User message content (null for auto-intro)
 * @param waitForGraph - Whether to wait for graph initialization
 * @returns Promise<ChatOperationResponse> - Operation tracking info
 */
async function sendRootChatMessage(
  conceptGraphId: string,
  wsClientId: string,
  content: string | null = null,
  waitForGraph: boolean = true
): Promise<ChatOperationResponse> {
  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/root/chat` as '/api/llm/conversations/{concept_graph_id}/root/chat',
    { content, wait_for_graph: waitForGraph } as RootChatRequest,
    undefined,
    { headers: { 'X-WS-Client-Id': wsClientId } }
  )
}

/**
 * React Query hook for sending a chat message to the root conversation.
 * The response streams via WebSocket - listen for chat_stream_* messages.
 *
 * @param conceptGraphId - The concept graph ID
 */
export function useSendRootChat(conceptGraphId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      wsClientId,
      content = null,
      waitForGraph = true,
    }: {
      wsClientId: string
      content?: string | null
      waitForGraph?: boolean
    }) => sendRootChatMessage(conceptGraphId, wsClientId, content, waitForGraph),
    onSuccess: () => {
      // Invalidate messages cache since new messages will be added
      queryClient.invalidateQueries({
        queryKey: conversationKeys.rootMessages(conceptGraphId),
      })
    },
  })
}

/**
 * Send a chat message to a node conversation with streaming response via WebSocket.
 * The response streams via WebSocket, this function returns operation tracking info.
 *
 * @param conceptGraphId - The concept graph ID
 * @param cgNodeId - The node ID within the concept graph
 * @param wsClientId - The WebSocket client ID for streaming
 * @param content - User message content
 * @returns Promise<ChatOperationResponse> - Operation tracking info
 */
async function sendNodeChatMessage(
  conceptGraphId: string,
  cgNodeId: string,
  wsClientId: string,
  content: string
): Promise<ChatOperationResponse> {
  return llmServiceClient.post(
    `/api/llm/conversations/${conceptGraphId}/nodes/${cgNodeId}/chat` as '/api/llm/conversations/{concept_graph_id}/nodes/{cg_node_id}/chat',
    { content } as NodeChatRequest,
    undefined,
    { headers: { 'X-WS-Client-Id': wsClientId } }
  )
}

/**
 * React Query hook for sending a chat message to a node conversation.
 * The response streams via WebSocket - listen for chat_stream_* messages.
 *
 * @param conceptGraphId - The concept graph ID
 * @param cgNodeId - The node ID within the concept graph
 */
export function useSendNodeChat(conceptGraphId: string, cgNodeId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ wsClientId, content }: { wsClientId: string; content: string }) =>
      sendNodeChatMessage(conceptGraphId, cgNodeId, wsClientId, content),
    onSuccess: () => {
      // Invalidate messages cache since new messages will be added
      queryClient.invalidateQueries({
        queryKey: conversationKeys.nodeMessages(conceptGraphId, cgNodeId),
      })
    },
  })
}

// Export types
export type {
  AddMessageRequest,
  MessageResponse,
  InitializeRootConversationResponse,
  InitializeNodeConversationResponse,
  ConversationResponse,
  RootChatRequest,
  NodeChatRequest,
  ChatOperationResponse,
}
