import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ArrowUp, PanelRightClose, Maximize2 } from 'lucide-react'
import { MessageBubble, type Message } from './message'
import {
  useInitializeRootConversation,
  useInitializeNodeConversation,
  useAddMessageToRootConversation,
  useAddMessageToNodeConversation,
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
  onCollapse?: () => void
  onToggleMinimap?: () => void
  graphTitle?: string
  domains?: string[]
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

export function Chat({ conceptGraphId, initialUserPrompt, selectedNode, onCollapse, onToggleMinimap, graphTitle, domains }: ChatProps) {
  const [inputValue, setInputValue] = useState('')

  // Separate state for root and node conversations
  const [rootMessages, setRootMessages] = useState<Message[]>([])
  const [nodeConversations, setNodeConversations] = useState<Record<string, Message[]>>({})

  const [loadingNodeIds, setLoadingNodeIds] = useState<Set<string>>(new Set())
  const [hasInitializedRoot, setHasInitializedRoot] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Hooks for root conversation
  const { mutate: initializeRootConversation, isPending: isInitializingRoot } = useInitializeRootConversation(conceptGraphId)
  const { mutate: addRootMessage, isPending: isAddingRootMessage } = useAddMessageToRootConversation(conceptGraphId)

  // Hooks for node conversation
  const { mutate: initializeNodeConversation } = useInitializeNodeConversation(conceptGraphId)
  const { mutate: addNodeMessage, isPending: isAddingNodeMessage } = useAddMessageToNodeConversation(
    conceptGraphId,
    selectedNode?.id ?? ''
  )

  // Determine current mode and messages
  const isNodeMode = selectedNode !== null && selectedNode !== undefined;
  const currentMessages = useMemo(() => isNodeMode ? (nodeConversations[selectedNode.id] ?? []) : rootMessages, [
    isNodeMode, selectedNode, nodeConversations, rootMessages
  ]);

  const isLoading = isNodeMode
    ? loadingNodeIds.has(selectedNode.id)
    : isInitializingRoot

  const isAddingMessage = isNodeMode ? isAddingNodeMessage : isAddingRootMessage

  // Initialize root conversation on mount
  useEffect(() => {
    const abortController = new AbortController()

    if (hasInitializedRoot) return;

    initializeRootConversation(
      { initialPrompt: initialUserPrompt, signal: abortController.signal },
      {
        onSuccess: (response) => {
          setRootMessages(response.messages.map(toMessage))
          setHasInitializedRoot(true)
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
  }, [hasInitializedRoot, initializeRootConversation, initialUserPrompt])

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

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentMessages])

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

  const handleSend = () => {
    if (inputValue.trim() && !isAddingMessage && !isLoading) {
      const content = inputValue.trim()

      // Optimistically add the message to the UI
      const tempId = `temp-${Date.now()}`
      const now = new Date()
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      updateCurrentMessages((prev) => [
        ...prev,
        { id: tempId, role: 'user', content, timestamp },
      ])
      setInputValue('')

      const onSuccess = (response: MessageResponse) => {
        updateCurrentMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId ? toMessage(response) : msg
          )
        )
      }

      const onError = (error: Error) => {
        console.error('Failed to send message:', error)
        updateCurrentMessages((prev) => prev.filter((msg) => msg.id !== tempId))
      }

      // Send to the appropriate backend endpoint
      if (isNodeMode && selectedNode) {
        addNodeMessage(
          { request: { role: 'user', content } },
          { onSuccess, onError }
        )
      } else {
        addRootMessage(
          { role: 'user', content },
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

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header - Only show when a node is selected */}
      {isNodeMode && selectedNode && (
        <div className="border-b px-4 py-3 flex-shrink-0 flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="font-semibold">{selectedNode.name}</h3>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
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
            {onCollapse && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onCollapse}
              >
                <PanelRightClose className="size-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Header when no node selected (root mode) */}
      {!isNodeMode && (graphTitle || onToggleMinimap || onCollapse) && (
        <div className="border-b px-4 py-3 flex-shrink-0 flex items-start justify-between gap-2">
          {graphTitle && (
            <div className="flex-1">
              <h3 className="font-semibold text-base">{graphTitle}</h3>
              {domains && domains.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {domains.map((domain) => (
                    <Badge key={domain} variant="secondary" className="text-xs">
                      {domain}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-1 flex-shrink-0">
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
            {onCollapse && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onCollapse}
              >
                <PanelRightClose className="size-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-sleek">
        <div className="flex flex-col">
          {currentMessages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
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
            disabled={!inputValue.trim() || isAddingMessage || isLoading}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <ArrowUp className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
