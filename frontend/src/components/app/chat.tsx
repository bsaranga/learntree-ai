import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SendHorizontal } from 'lucide-react'

export function Chat() {
  const [message, setMessage] = useState('')

  const handleSend = () => {
    if (message.trim()) {
      // TODO: Implement message sending logic
      console.log('Sending message:', message)
      setMessage('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="border-b px-4 py-3">
        <h3 className="font-semibold">Title Card Of The Active Node</h3>
        <p className="text-xs text-muted-foreground">
          When a node is clicked, its title will appear here.
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p className="text-sm text-center">
            No messages yet. Start a conversation to explore the concept map.
          </p>
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button onClick={handleSend} size="icon" disabled={!message.trim()}>
            <SendHorizontal className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
