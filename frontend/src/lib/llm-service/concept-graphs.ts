import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { llmServiceClient } from './client'
import { apiClient } from '@/lib/api/client'
import { directStreamParser, textStreamParser } from '@/lib/utils'
import type { components } from './types.gen'
import conf from '@/config'

// Type aliases
type ConceptGraphRequest = components['schemas']['ConceptGraphRequest']
type ConceptGraphResponse = components['schemas']['ConceptGraphResponse']
type ConceptNode = components['schemas']['ConceptNode']
type PeekEdgeRequest = components['schemas']['PeekEdgeRequest']

// Query key factory
export const conceptGraphKeys = {
  all: ['conceptGraphs'] as const,
  detail: (id: string) => [...conceptGraphKeys.all, id] as const,
  initialize: (id: string) => [...conceptGraphKeys.all, 'initialize', id] as const,
}

/**
 * Create a new concept graph with AI-generated metadata.
 *
 * Extracts:
 * - A title for the concept graph based on the user prompt
 * - Field/discipline tags for categorization
 *
 * @param request - The concept graph creation request
 * @returns Promise<ConceptGraphResponse> - The created concept graph
 * @throws LLMServiceError if the request fails
 */
async function createConceptGraph(request: ConceptGraphRequest): Promise<ConceptGraphResponse> {
  return llmServiceClient.post('/api/llm/cgraphs/create', request)
}

/**
 * React Query hook for creating concept graphs.
 * Automatically caches the result for retrieval via useConceptGraph.
 */
export function useCreateConceptGraph() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createConceptGraph,
    onSuccess: (data) => {
      // Cache the created concept graph for later retrieval
      queryClient.setQueryData(conceptGraphKeys.detail(data.id), data);
      queryClient.invalidateQueries({ queryKey: ['concept-graphs'] })
    },
  })
}

/**
 * React Query hook for retrieving a concept graph by ID.
 * First checks cache (populated when creating), then fetches from API.
 */
export function useConceptGraph(id: string): ReturnType<typeof useQuery<ConceptGraphResponse>> {
  return useQuery({
    queryKey: conceptGraphKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get(`/api/ConceptGraph/${id}` as '/api/ConceptGraph/{id}')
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
 * Stream concept graph initialization data from the backend.
 * Uses fetch with streaming response and passes chunks to a reducer callback.
 *
 * @param conceptGraphId - The ID of the concept graph to initialize
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function initializeSubGraph(
  conceptGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/cgraphs/initialize/${conceptGraphId}`

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    signal: options?.signal,
  })

  if (!response.ok) {
    throw new Error(`Failed to initialize concept graph: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('Response body is null')
  }

  await directStreamParser(response.body.getReader(), reducer, finallyCallback)
}

/**
 * React Query hook for streaming concept graph initialization.
 * Wraps initializeConceptGraphStream in a useMutation for better integration with TanStack Query.
 *
 * @param conceptGraphId - The ID of the concept graph to initialize
 * @param reducer - Callback function that receives each streamed chunk
 */
export function useInitializeSubGraph(
  conceptGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void
) {
  return useMutation({
    mutationFn: ({ signal }: { signal?: AbortSignal }) =>
      initializeSubGraph(conceptGraphId, reducer, finallyCallback, { signal }),
  })
}

/**
 * Stream concept expansion data from the backend.
 * Expands a concept node by generating sub-concepts.
 * Uses fetch with streaming response and passes chunks to a reducer callback.
 *
 * @param conceptGraphId - The ID of the concept graph containing the node
 * @param node - The concept node to expand
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function expandConcept(
  conceptGraphId: string,
  node: ConceptNode,
  reducer: (payload: string) => void,
  finallyCallback?: () => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/cgraphs/expand/${conceptGraphId}`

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
 * @param conceptGraphId - The ID of the concept graph containing the node
 * @param reducer - Callback function that receives each streamed chunk
 */
export function useExpandConcept(
  conceptGraphId: string,
  reducer: (payload: string) => void,
  finallyCallback?: () => void
) {
  return useMutation({
    mutationFn: ({ node, signal }: { node: ConceptNode; signal?: AbortSignal }) =>
      expandConcept(conceptGraphId, node, reducer, finallyCallback, { signal }),
  })
}

/**
 * Peek at a concept node to get a brief description.
 * Streams a 1-2 sentence explanation of the concept's meaning and significance.
 *
 * @param conceptGraphId - The ID of the concept graph containing the node
 * @param node - The concept node to peek
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function peekConcept(
  conceptGraphId: string,
  node: ConceptNode,
  reducer: (payload: string) => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/cgraphs/peek/${conceptGraphId}`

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
 * @param conceptGraphId - The ID of the concept graph containing the node
 * @param reducer - Callback function that receives each streamed chunk
 */
export function usePeekConcept(
  conceptGraphId: string,
  reducer: (payload: string) => void
) {
  return useMutation({
    mutationFn: ({ node, signal }: { node: ConceptNode; signal?: AbortSignal }) =>
      peekConcept(conceptGraphId, node, reducer, { signal }),
  })
}

/**
 * Peek at an edge to get a brief explanation of the relationship.
 * Streams a 1-2 sentence explanation of how the source and target concepts are related.
 *
 * @param conceptGraphId - The ID of the concept graph containing the edge
 * @param request - The edge request containing source and target concepts
 * @param reducer - Callback function that receives each streamed chunk
 * @param options - Optional configuration
 * @param options.signal - AbortSignal for cancellation
 */
async function peekEdge(
  conceptGraphId: string,
  request: PeekEdgeRequest,
  reducer: (payload: string) => void,
  options?: { signal?: AbortSignal }
) {
  const url = `${conf.ApiBaseUrl}/api/llm/cgraphs/peek-edge/${conceptGraphId}`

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
 * @param conceptGraphId - The ID of the concept graph containing the edge
 * @param reducer - Callback function that receives each streamed chunk
 */
export function usePeekEdge(
  conceptGraphId: string,
  reducer: (payload: string) => void
) {
  return useMutation({
    mutationFn: ({ request, signal }: { request: PeekEdgeRequest; signal?: AbortSignal }) =>
      peekEdge(conceptGraphId, request, reducer, { signal }),
  })
}

// ==================== Graph Data Operations ====================

type GraphDataResponse = components['schemas']['GraphDataResponse']

/**
 * Fetch the full graph data (nodes and edges) from the LLM service.
 * This retrieves data from the Apache AGE graph database.
 *
 * @param conceptGraphId - The ID of the concept graph
 * @returns GraphDataResponse with nodes and edges
 */
async function getGraphData(conceptGraphId: string): Promise<GraphDataResponse> {
  const url = `${conf.ApiBaseUrl}/api/llm/cgraphs/graph/${conceptGraphId}`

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
 * @param conceptGraphId - The ID of the concept graph
 * @param enabled - Whether to enable the query (default: true)
 */
export function useGraphData(conceptGraphId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['graphData', conceptGraphId],
    queryFn: () => getGraphData(conceptGraphId),
    staleTime: 0,
    refetchOnMount: 'always',
    enabled,
  })
}

// Export types
export type {
  ConceptGraphRequest,
  ConceptGraphResponse,
  ConceptNode,
  PeekEdgeRequest,
  GraphDataResponse
}
