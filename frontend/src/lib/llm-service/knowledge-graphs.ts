import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import { apiClient } from '@/lib/api/client'
import { directStreamParser, textStreamParser } from '@/lib/utils'
import type { components } from './types.gen'
import conf from '@/config'

// Type aliases
type KnowledgeGraphRequest = components['schemas']['KnowledgeGraphRequest']
type KnowledgeGraphResponse = components['schemas']['KnowledgeGraphResponse']
type ConceptNode = components['schemas']['ConceptNode']
type PeekEdgeRequest = components['schemas']['PeekEdgeRequest']

// Query key factory
export const knowledgeGraphKeys = {
  all: ['knowledgeGraphs'] as const,
  detail: (id: string) => [...knowledgeGraphKeys.all, id] as const,
  initialize: (id: string) => [...knowledgeGraphKeys.all, 'initialize', id] as const,
}

/**
 * Create a new knowledge graph with AI-generated metadata.
 *
 * Extracts:
 * - A title for the knowledge graph based on the user prompt
 * - Field/discipline tags for categorization
 *
 * @param request - The knowledge graph creation request
 * @returns Promise<KnowledgeGraphResponse> - The created knowledge graph
 * @throws LLMServiceError if the request fails
 */
async function createKnowledgeGraph(request: KnowledgeGraphRequest): Promise<KnowledgeGraphResponse> {
  return llmServiceClient.post('/api/llm/knowledgegraphs/create', request)
}

/**
 * React Query hook for creating knowledge graphs.
 * Automatically caches the result for retrieval via useKnowledgeGraph.
 */
export function useCreateKnowledgeGraph() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createKnowledgeGraph,
    onSuccess: (data) => {
      // Cache the created knowledge graph for later retrieval
      queryClient.setQueryData(knowledgeGraphKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['knowledge-graphs'] })
    },
  })
}

/**
 * React Query hook for retrieving a knowledge graph by ID.
 * First checks cache (populated when creating), then fetches from API.
 */
export function useKnowledgeGraph(id: string): ReturnType<typeof useQuery<KnowledgeGraphResponse>> {
  return useQuery({
    queryKey: knowledgeGraphKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get(`/api/KnowledgeGraph/${id}` as '/api/KnowledgeGraph/{id}')
      return {
        id: response.id ?? '',
        name: response.name ?? '',
        user_prompt: response.user_prompt ?? '',
        field_tags: response.field_tags ?? [],
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/**
 * Stream knowledge graph initialization data from the backend.
 * Uses fetch with streaming response and passes chunks to a reducer callback.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph to initialize
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function initializeSubGraph(
  knowledgeGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/knowledgegraphs/initialize/${knowledgeGraphId}`

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to initialize knowledge graph: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await directStreamParser(response.body.getReader(), reducer, finallyCallback)
}

/**
 * React Query hook for streaming knowledge graph initialization.
 * Wraps initializeKnowledgeGraphStream in a useMutation for better integration with TanStack Query.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph to initialize
 * @param reducer - Callback function that receives each streamed chunk
 */
export function useInitializeSubGraph(
  knowledgeGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void
) {
  return useMutation({
    mutationFn: ({ signal }: { signal?: AbortSignal }) =>
      initializeSubGraph(knowledgeGraphId, reducer, finallyCallback, { signal }),
  })
}

/**
 * Stream concept expansion data from the backend.
 * Expands a concept node by generating sub-concepts.
 * Uses fetch with streaming response and passes chunks to a reducer callback.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the node
 * @param node - The concept node to expand
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function expandConcept(
  knowledgeGraphId: string,
  node: ConceptNode,
  reducer: (payload: string) => void,
  finallyCallback?: () => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/knowledgegraphs/expand/${knowledgeGraphId}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(node),
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to expand concept: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await directStreamParser(response.body.getReader(), reducer, finallyCallback)
}

/**
 * React Query hook for streaming concept expansion.
 * Wraps expandConcept in a useMutation for better integration with TanStack Query.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the node
 * @param reducer - Callback function that receives each streamed chunk
 */
export function useExpandConcept(
  knowledgeGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void
) {
  return useMutation({
    mutationFn: ({ node, signal }: { node: ConceptNode; signal?: AbortSignal }) =>
      expandConcept(knowledgeGraphId, node, reducer, finallyCallback, { signal }),
  })
}

/**
 * Peek at a concept node to get a brief description.
 * Streams a 1-2 sentence explanation of the concept's meaning and significance.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the node
 * @param node - The concept node to peek
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function peekConcept(
  knowledgeGraphId: string,
  node: ConceptNode,
  reducer: (payload: string) => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/knowledgegraphs/peek/${knowledgeGraphId}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(node),
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to peek concept: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await textStreamParser(response.body.getReader(), reducer)
}

/**
 * React Query hook for peeking at a concept node.
 * Streams a brief description of the concept.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the node
 * @param reducer - Callback function that receives each streamed chunk
 */
export function usePeekConcept(
  knowledgeGraphId: string,
  reducer: (payload: string) => void
) {
  return useMutation({
    mutationFn: ({ node, signal }: { node: ConceptNode; signal?: AbortSignal }) =>
      peekConcept(knowledgeGraphId, node, reducer, { signal }),
  })
}

/**
 * Peek at an edge to get a brief explanation of the relationship.
 * Streams a 1-2 sentence explanation of how the source and target concepts are related.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the edge
 * @param request - The edge request containing source and target concepts
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function peekEdge(
  knowledgeGraphId: string,
  request: PeekEdgeRequest,
  reducer: (payload: string) => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/knowledgegraphs/peek-edge/${knowledgeGraphId}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(request),
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to peek edge: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await textStreamParser(response.body.getReader(), reducer)
}

/**
 * React Query hook for peeking at an edge relationship.
 * Streams a brief explanation of the relationship between two concepts.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph containing the edge
 * @param reducer - Callback function that receives each streamed chunk
 */
export function usePeekEdge(
  knowledgeGraphId: string,
  reducer: (payload: string) => void
) {
  return useMutation({
    mutationFn: ({ request, signal }: { request: PeekEdgeRequest; signal?: AbortSignal }) =>
      peekEdge(knowledgeGraphId, request, reducer, { signal }),
  })
}

// ==================== Graph Data Operations ====================

type GraphDataResponse = components['schemas']['GraphDataResponse']

/**
 * Fetch the full graph data (nodes and edges) from the LLM service.
 * This retrieves data from the Apache AGE graph database.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph
 * @returns GraphDataResponse with nodes and edges
 */
async function getGraphData(knowledgeGraphId: string): Promise<GraphDataResponse> {
  const url = `${conf.ApiBaseUrl}/api/llm/knowledgegraphs/graph/${knowledgeGraphId}`

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch graph data: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

/**
 * React Query hook for fetching full graph data from the LLM service.
 * Replaces the old useSubGraphs hook that fetched from the main API.
 *
 * @param knowledgeGraphId - The ID of the knowledge graph
 * @param enabled - Whether to enable the query (default: true)
 */
export function useGraphData(knowledgeGraphId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['graphData', knowledgeGraphId],
    queryFn: () => getGraphData(knowledgeGraphId),
    staleTime: 0,
    refetchOnMount: 'always',
    enabled,
  })
}

// Export types
export type {
  KnowledgeGraphRequest,
  KnowledgeGraphResponse,
  ConceptNode,
  PeekEdgeRequest,
  GraphDataResponse
}
