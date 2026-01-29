import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ArrowUp, Maximize2, Loader2, ArrowLeft, MessageCircleQuestion } from 'lucide-react'
import { MessageBubble, type Message } from './message'
import {
  useInitializeRootConversation,
  useInitializeNodeConversation,
  useSendRootChat,
  useSendNodeChat,
  useChatStreaming,
  useWebSocketContext,
  type MessageResponse,
} from '@/lib/llm-service'

export interface SelectedNode {
  id: string
  name: string
}

interface ChatProps {
  conceptGraphId: string
  initialUserPrompt: string
  selectedNode?: SelectedNode | null
  onToggleMinimap?: () => void
  onBackToRoot?: () => void
  autoExplain?: boolean
  onAutoExplainConsumed?: () => void
}

/**
 * Convert a MessageResponse from the API to the local Message type
 */
function toMessage(response: MessageResponse): Message {
  const date = new Date(response.created_at)
  const timestamp = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return {
    id: response.id,
    role: response.role as 'user' | 'assistant',
    content: response.content,
    timestamp,
  }
}

export function Chat({ conceptGraphId, initialUserPrompt, selectedNode, onToggleMinimap, onBackToRoot, autoExplain, onAutoExplainConsumed }: ChatProps) {
  const [inputValue, setInputValue] = useState('')

  // Separate state for root and node conversations
  const [rootMessages, setRootMessages] = useState<Message[]>([])
  const [nodeConversations, setNodeConversations] = useState<Record<string, Message[]>>({})

  const [loadingNodeIds, setLoadingNodeIds] = useState<Set<string>>(new Set())
  const [hasInitializedRoot, setHasInitializedRoot] = useState(false)

  const messagesContainerRef = useRef<HTMLDivElement>(null)

  // Hooks for root conversation
  const { mutate: initializeRootConversation, isPending: isInitializingRoot } = useInitializeRootConversation(conceptGraphId)
  const { mutate: sendRootChat, isPending: isSendingRootChat } = useSendRootChat(conceptGraphId)

  // Hooks for node conversation
  const { mutate: initializeNodeConversation } = useInitializeNodeConversation(conceptGraphId)
  const { mutate: sendNodeChat, isPending: isSendingNodeChat } = useSendNodeChat(
    conceptGraphId,
    selectedNode?.id ?? ''
  )

  // WebSocket connection state
  const { isConnected: isWsConnected, clientId: wsClientId } = useWebSocketContext()

  // Chat streaming state
  const { streamingMessage, isStreaming, error: streamingError, reset: resetStreaming } = useChatStreaming()

  // Determine current mode and messages
  const isNodeMode = selectedNode !== null && selectedNode !== undefined;
  const currentMessages = useMemo(() => isNodeMode ? (nodeConversations[selectedNode.id] ?? []) : rootMessages, [
    isNodeMode, selectedNode, nodeConversations, rootMessages
  ]);

  const isLoading = isNodeMode
    ? loadingNodeIds.has(selectedNode.id)
    : (isInitializingRoot || !isWsConnected)

  const isSendingMessage = isNodeMode ? isSendingNodeChat : isSendingRootChat

  // Build display messages including any streaming message
  const displayMessages = useMemo(() => {
    const messages = [...currentMessages]

    // Add streaming message as an assistant message at the end
    if (streamingMessage && streamingMessage.content) {
      messages.push({
        id: streamingMessage.id,
        role: 'assistant' as const,
        content: streamingMessage.content,
        timestamp: streamingMessage.timestamp,
      })
    }

    return messages
  }, [currentMessages, streamingMessage])

  // Initialize root conversation on mount (wait for WebSocket to be connected)
  useEffect(() => {
    const abortController = new AbortController()

    // Wait for WebSocket to be connected before initializing
    if (hasInitializedRoot || !isWsConnected) return;

    initializeRootConversation(
      { initialPrompt: initialUserPrompt, signal: abortController.signal },
      {
        onSuccess: (response) => {
          setRootMessages(response.messages.map(toMessage))
          setHasInitializedRoot(true)

          // If this is a new conversation, trigger the auto-intro response
          // The server will generate an introduction based on the concept graph context
          if (response.is_new && wsClientId) {
            sendRootChat(
              { wsClientId, content: null, waitForGraph: true },
              {
                onError: (error) => {
                  console.error('Failed to trigger auto-intro:', error)
                },
              }
            )
          }
        },
        onError: (error) => {
          // Don't log abort errors
          if (error.name !== 'AbortError') {
            console.error('Failed to initialize conversation:', error)
          }
        },
      }
    )

    return () => {
      abortController.abort()
    }
  }, [hasInitializedRoot, isWsConnected, wsClientId, initializeRootConversation, sendRootChat, initialUserPrompt])

  // When a node is selected, fetch its conversation from the server if not already loaded
  useEffect(() => {
    if (selectedNode && !(selectedNode.id in nodeConversations)) {
      // Mark this node as loading
      setLoadingNodeIds(prev => new Set(prev).add(selectedNode.id))

      // Fetch conversation from server
      initializeNodeConversation(selectedNode.id, {
        onSuccess: (response) => {
          setNodeConversations(prev => ({
            ...prev,
            [selectedNode.id]: response.messages.map(toMessage)
          }))
          setLoadingNodeIds(prev => {
            const next = new Set(prev)
            next.delete(selectedNode.id)
            return next
          })
        },
        onError: (error) => {
          console.error('Failed to initialize node conversation:', error)
          // Still initialize with empty array on error
          setNodeConversations(prev => ({
            ...prev,
            [selectedNode.id]: []
          }))
          setLoadingNodeIds(prev => {
            const next = new Set(prev)
            next.delete(selectedNode.id)
            return next
          })
        },
      })
    }
  }, [selectedNode, nodeConversations, initializeNodeConversation])

  // Auto-scroll to bottom when messages change or during streaming
  // Use scrollTo on the container instead of scrollIntoView to prevent parent containers from scrolling
  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [displayMessages, streamingMessage])

  // Update messages based on mode
  const updateCurrentMessages = useCallback((updater: (prev: Message[]) => Message[]) => {
    if (isNodeMode && selectedNode) {
      setNodeConversations(prev => ({
        ...prev,
        [selectedNode.id]: updater(prev[selectedNode.id] ?? [])
      }))
    } else {
      setRootMessages(updater)
    }
  }, [isNodeMode, selectedNode])

  // When streaming ends, add the final message to the conversation
  useEffect(() => {
    if (streamingMessage && !streamingMessage.isStreaming && streamingMessage.content) {
      // Streaming completed, add the final message to the conversation state
      updateCurrentMessages((prev) => [
        ...prev,
        {
          id: streamingMessage.id,
          role: 'assistant' as const,
          content: streamingMessage.content,
          timestamp: streamingMessage.timestamp,
        },
      ])
      resetStreaming()
    }
  }, [streamingMessage, updateCurrentMessages, resetStreaming])

  const handleSend = () => {
    if (inputValue.trim() && !isSendingMessage && !isLoading && !isStreaming) {
      const content = inputValue.trim()

      // Check WebSocket connection
      if (!isWsConnected || !wsClientId) {
        console.error('WebSocket not connected')
        return
      }

      // Optimistically add the user message to the UI
      const tempId = `temp-${Date.now()}`
      const now = new Date()
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      updateCurrentMessages((prev) => [
        ...prev,
        { id: tempId, role: 'user', content, timestamp },
      ])
      setInputValue('')

      const onSuccess = (response: { user_message_id?: string | null }) => {
        // Update the temp message with the real ID if provided
        if (response.user_message_id) {
          updateCurrentMessages((prev) =>
            prev.map((msg) =>
              msg.id === tempId ? { ...msg, id: response.user_message_id! } : msg
            )
          )
        }
        // The assistant response will come via WebSocket streaming
      }

      const onError = (error: Error) => {
        console.error('Failed to send message:', error)
        updateCurrentMessages((prev) => prev.filter((msg) => msg.id !== tempId))
      }

      // Send to the appropriate backend endpoint with streaming
      if (isNodeMode && selectedNode) {
        sendNodeChat(
          { wsClientId, content },
          { onSuccess, onError }
        )
      } else {
        sendRootChat(
          { wsClientId, content },
          { onSuccess, onError }
        )
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Ctrl+Enter or Cmd+Enter
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickExplain = useCallback(() => {
    if (!isNodeMode || !selectedNode || !isWsConnected || !wsClientId || isSendingMessage || isLoading || isStreaming) {
      return
    }

    const content = `Explain "${selectedNode.name}" to me.`
    const tempId = `temp-${Date.now()}`
    const now = new Date()
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    updateCurrentMessages((prev) => [
      ...prev,
      { id: tempId, role: 'user', content, timestamp },
    ])

    sendNodeChat(
      { wsClientId, content },
      {
        onSuccess: (response) => {
          if (response.user_message_id) {
            updateCurrentMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempId ? { ...msg, id: response.user_message_id! } : msg
              )
            )
          }
        },
        onError: (error) => {
          console.error('Failed to send quick explain:', error)
          updateCurrentMessages((prev) => prev.filter((msg) => msg.id !== tempId))
        },
      }
    )
  }, [isNodeMode, selectedNode, isWsConnected, wsClientId, isSendingMessage, isLoading, isStreaming, updateCurrentMessages, sendNodeChat])

  // Auto-trigger explanation when autoExplain is set (from Explain button in context menu)
  useEffect(() => {
    if (autoExplain && isNodeMode && selectedNode && !isLoading && currentMessages.length === 0) {
      handleQuickExplain()
      onAutoExplainConsumed?.()
    }
  }, [autoExplain, isNodeMode, selectedNode, isLoading, currentMessages.length, handleQuickExplain, onAutoExplainConsumed])

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header - Only show when a node is selected */}
      {isNodeMode && selectedNode && (
        <div className="border-b px-4 py-3 flex-shrink-0 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            {onBackToRoot && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onBackToRoot}
                title="Back to root conversation"
                className="size-8"
              >
                <ArrowLeft className="size-4" />
              </Button>
            )}
            <h3 className="font-semibold">{selectedNode.name}</h3>
          </div>
          {onToggleMinimap && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMinimap}
              title="Expand graph view"
            >
              <Maximize2 className="size-4" />
            </Button>
          )}
        </div>
      )}

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-sleek chat-messages-container"
      >
        {/* Empty state for node conversations */}
        {isNodeMode && selectedNode && displayMessages.length === 0 && !isLoading ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-muted-foreground text-sm text-center">
              Start chatting to learn more about <span className="font-medium text-foreground">{selectedNode.name}</span>
              <br />
              or generate a{' '}
              <button
                onClick={handleQuickExplain}
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                <MessageCircleQuestion className="size-3.5" />
                quick explanation
              </button>
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {displayMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {/* Typing indicator when streaming is starting (no content yet) */}
            {streamingMessage && streamingMessage.isStreaming && !streamingMessage.content && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm py-2">
                <Loader2 className="size-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
            {/* Streaming error */}
            {streamingError && (
              <div className="text-destructive text-sm py-2">
                Error: {streamingError.message}
                {streamingError.recoverable && (
                  <Button variant="link" size="sm" onClick={resetStreaming} className="ml-2">
                    Dismiss
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t p-3 flex-shrink-0">
        <div className="relative">
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a follow-up question... (Ctrl+Enter to send)"
            className="h-14 min-h-14 max-h-14 resize-none overflow-y-auto py-4 px-4 pr-14 scrollbar-hide"
            rows={1}
          />
          <Button
            onClick={handleSend}
            variant="ghost"
            size="icon"
            disabled={!inputValue.trim() || isSendingMessage || isLoading || isStreaming}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <ArrowUp className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
