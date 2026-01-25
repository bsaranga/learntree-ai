import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { SendHorizontal, PanelRightClose, Maximize2 } from 'lucide-react'
import { MessageBubble, type Message } from './message'
import {
  useInitializeRootConversation,
  useAddMessageToRootConversation,
  type MessageResponse,
} from '@/lib/llm-service'

interface ChatProps {
  conceptGraphId: string
  initialUserPrompt: string
  onCollapse?: () => void
  onToggleMinimap?: () => void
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

export function Chat({ conceptGraphId, initialUserPrompt, onCollapse, onToggleMinimap }: ChatProps) {
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [isInitializing, setIsInitializing] = useState(true)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { mutate: initializeConversation } = useInitializeRootConversation(conceptGraphId)
  const { mutate: addMessage, isPending: isAddingMessage } = useAddMessageToRootConversation(conceptGraphId)

  // On mount, initialize the conversation (idempotent - creates if new, fetches if exists)
  useEffect(() => {
    initializeConversation(initialUserPrompt, {
      onSuccess: (response) => {
        // Populate messages from the server response
        setMessages(response.messages.map(toMessage))
        setIsInitializing(false)
      },
      onError: (error) => {
        console.error('Failed to initialize conversation:', error)
        setIsInitializing(false)
      },
    })
  }, [initializeConversation, initialUserPrompt])

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = 'auto'
      // Set height to scrollHeight to fit content
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }, [inputValue])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (inputValue.trim() && !isAddingMessage && !isInitializing) {
      const content = inputValue.trim()

      // Optimistically add the message to the UI
      const tempId = `temp-${Date.now()}`
      const now = new Date()
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

      setMessages((prev) => [
        ...prev,
        { id: tempId, role: 'user', content, timestamp },
      ])
      setInputValue('')

      // Send to the backend
      addMessage(
        { role: 'user', content },
        {
          onSuccess: (response) => {
            // Update the temp message with the real ID
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === tempId ? toMessage(response) : msg
              )
            )
          },
          onError: (error) => {
            console.error('Failed to send message:', error)
            // Remove the failed message from the UI
            setMessages((prev) => prev.filter((msg) => msg.id !== tempId))
          },
        }
      )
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
      {/* Chat Header */}
      <div className="border-b px-4 py-3 flex-shrink-0 flex items-start justify-between gap-2">
        <div className="flex-1">
          <h3 className="font-semibold">Title Card Of The Active Node</h3>
          <p className="text-xs text-muted-foreground">
            When a node is clicked, its title will appear here.
          </p>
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

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 min-h-0 scrollbar-sleek">
        <div className="flex flex-col">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t p-4 flex-shrink-0">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Ctrl+Enter to send)"
            className="flex-1 max-h-[200px] resize-none overflow-y-auto"
            rows={1}
          />
          <Button onClick={handleSend} size="icon" disabled={!inputValue.trim() || isAddingMessage || isInitializing}>
            <SendHorizontal className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
