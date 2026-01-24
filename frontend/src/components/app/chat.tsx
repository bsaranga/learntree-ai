import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { SendHorizontal, PanelRightClose, Maximize2 } from 'lucide-react'
import { MessageBubble, type Message } from './message'

interface ChatProps {
  onCollapse?: () => void
  onToggleMinimap?: () => void
}

// Mock conversation data
const mockMessages: Message[] = [
  {
    id: '1',
    role: 'user',
    content: 'Can you explain what React Hooks are?',
    timestamp: '10:30 AM',
  },
  {
    id: '2',
    role: 'assistant',
    content: 'React Hooks are functions that let you use state and other React features in functional components. They were introduced in React 16.8 to allow you to use state and lifecycle features without writing a class component.',
    timestamp: '10:30 AM',
  },
  {
    id: '3',
    role: 'user',
    content: 'What are the most commonly used hooks?',
    timestamp: '10:31 AM',
  },
  {
    id: '4',
    role: 'assistant',
    content: 'The most commonly used hooks are:\n\n1. useState - for managing component state\n2. useEffect - for side effects and lifecycle events\n3. useContext - for accessing context values\n4. useRef - for accessing DOM elements and storing mutable values\n5. useMemo and useCallback - for performance optimization',
    timestamp: '10:31 AM',
  },
  {
    id: '5',
    role: 'user',
    content: 'How does useState work?',
    timestamp: '10:32 AM',
  },
  {
    id: '6',
    role: 'assistant',
    content: 'useState is a hook that returns a pair: the current state value and a function to update it. You call it with the initial state, and it returns these two values in an array.\n\nFor example:\nconst [count, setCount] = useState(0)\n\nHere, "count" is the state variable and "setCount" is the function to update it.',
    timestamp: '10:32 AM',
  },
]

export function Chat({ onCollapse, onToggleMinimap }: ChatProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-resize textarea based on content
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = 'auto'
      // Set height to scrollHeight to fit content
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }, [message])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mockMessages])

  const handleSend = () => {
    if (message.trim()) {
      // TODO: Implement message sending logic
      console.log('Sending message:', message)
      setMessage('')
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
          {mockMessages.map((msg) => (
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
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Ctrl+Enter to send)"
            className="flex-1 max-h-[200px] resize-none overflow-y-auto"
            rows={1}
          />
          <Button onClick={handleSend} size="icon" disabled={!message.trim()}>
            <SendHorizontal className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
