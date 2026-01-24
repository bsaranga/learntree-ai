import { useMutation, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import type { components } from './types.gen'

// Type aliases
type AddMessageRequest = components['schemas']['AddMessageRequest']
type MessageResponse = components['schemas']['MessageResponse']

// Query key factory
export const conversationKeys = {
  all: ['conversations'] as const,
  byConceptGraph: (conceptGraphId: string) =>
    [...conversationKeys.all, 'conceptGraph', conceptGraphId] as const,
  rootMessages: (conceptGraphId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'root', 'messages'] as const,
  nodeMessages: (conceptGraphId: string, nodeId: string) =>
    [...conversationKeys.byConceptGraph(conceptGraphId), 'node', nodeId, 'messages'] as const,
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

// Export types
export type { AddMessageRequest, MessageResponse }
