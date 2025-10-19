# Frontend Integration Example

This document shows how to integrate the LLM service into your React frontend.

## API Client Hook

Create a custom hook for LLM operations in `frontend/src/lib/api/llm.ts`:

```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'

// Types (these should match your FastAPI Pydantic schemas)
export interface ChatRequest {
  message: string
  user_id: string
  conversation_id?: number
  title?: string
}

export interface Message {
  id: number
  conversation_id: number
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
}

export interface ChatResponse {
  conversation_id: number
  message: Message
  assistant_message: Message
}

export interface Conversation {
  id: number
  user_id: string
  title: string
  created_at: string
  updated_at?: string
  messages?: Message[]
}

// Chat mutation
export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: ChatRequest) => {
      const response = await api<ChatResponse>('/api/llm/chat', {
        method: 'POST',
        body: request
      })
      return response
    },
    onSuccess: (data) => {
      // Invalidate conversations list to reflect new/updated conversation
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({
        queryKey: ['conversation', data.conversation_id]
      })
    }
  })
}

// List conversations query
export function useConversations(userId: string) {
  return useQuery({
    queryKey: ['conversations', userId],
    queryFn: async () => {
      const response = await api<Conversation[]>(
        \`/api/llm/conversations?user_id=\${userId}\`
      )
      return response
    }
  })
}

// Get single conversation query
export function useConversation(conversationId: number) {
  return useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      const response = await api<Conversation>(
        \`/api/llm/conversations/\${conversationId}\`
      )
      return response
    },
    enabled: conversationId > 0
  })
}

// Delete conversation mutation
export function useDeleteConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (conversationId: number) => {
      await api(\`/api/llm/conversations/\${conversationId}\`, {
        method: 'DELETE'
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    }
  })
}
```

## Chat Component Example

Create a chat interface in `frontend/src/components/app/chat.tsx`:

```tsx
import { useState } from 'react'
import { useUser } from '@/lib/api/auth'
import { useSendMessage, useConversation } from '@/lib/api/llm'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'

interface ChatProps {
  conversationId?: number
}

export function Chat({ conversationId }: ChatProps) {
  const [message, setMessage] = useState('')
  const { data: user } = useUser()
  const { data: conversation } = useConversation(conversationId ?? 0)
  const sendMessage = useSendMessage()

  const handleSend = async () => {
    if (!message.trim() || !user) return

    await sendMessage.mutateAsync({
      message: message.trim(),
      user_id: user.id,
      conversation_id: conversationId,
      title: conversationId ? undefined : 'New Conversation'
    })

    setMessage('')
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <h2 className="text-2xl font-bold">
          {conversation?.title ?? 'New Chat'}
        </h2>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Message history */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {conversation?.messages?.map((msg) => (
            <div
              key={msg.id}
              className={\`p-3 rounded-lg \${
                msg.role === 'user'
                  ? 'bg-blue-100 ml-auto max-w-[80%]'
                  : 'bg-gray-100 mr-auto max-w-[80%]'
              }\`}
            >
              <p className="text-sm font-semibold">
                {msg.role === 'user' ? 'You' : 'Assistant'}
              </p>
              <p className="mt-1">{msg.content}</p>
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="space-y-2">
          <Textarea
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            rows={3}
          />
        </div>
      </CardContent>

      <CardFooter>
        <Button
          onClick={handleSend}
          disabled={!message.trim() || sendMessage.isPending}
          className="w-full"
        >
          {sendMessage.isPending ? 'Sending...' : 'Send Message'}
        </Button>
      </CardFooter>
    </Card>
  )
}
```

## Conversations List Component

Create a list view in `frontend/src/components/app/conversation-list.tsx`:

```tsx
import { useConversations, useDeleteConversation } from '@/lib/api/llm'
import { useUser } from '@/lib/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Trash2 } from 'lucide-react'

export function ConversationList() {
  const { data: user } = useUser()
  const { data: conversations, isLoading } = useConversations(user?.id ?? '')
  const deleteConversation = useDeleteConversation()

  if (isLoading) {
    return <div>Loading conversations...</div>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Your Conversations</h2>

      {conversations?.length === 0 ? (
        <p className="text-gray-500">No conversations yet. Start a new chat!</p>
      ) : (
        <div className="grid gap-4">
          {conversations?.map((conv) => (
            <Card key={conv.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{conv.title}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteConversation.mutate(conv.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">
                  Last updated: {new Date(conv.updated_at ?? conv.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
```

## Route Example

Create a route in `frontend/src/routes/chat.tsx`:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { Chat } from '@/components/app/chat'
import { ConversationList } from '@/components/app/conversation-list'

export const Route = createFileRoute('/chat')({
  component: ChatPage
})

function ChatPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="grid md:grid-cols-[300px_1fr] gap-8">
        {/* Sidebar with conversations list */}
        <aside>
          <ConversationList />
        </aside>

        {/* Main chat area */}
        <main>
          <Chat />
        </main>
      </div>
    </div>
  )
}
```

## Usage Notes

1. **Authentication Required**: All LLM endpoints require user authentication. The API client automatically includes credentials with requests.

2. **User ID**: The backend's YARP interceptor extracts the user ID from JWT claims and adds it as the `X-User-Id` header. The FastAPI service can read this header for additional validation.

3. **Error Handling**: The API client automatically handles 401 responses by refreshing the access token. Other errors should be handled in your components.

4. **Real-time Updates**: For real-time chat updates, consider adding WebSocket support to both services.

## Testing

To test the integration:

1. Ensure all services are running:
   - FastAPI: `http://localhost:8000`
   - ASP.NET Core: `http://localhost:5000`
   - React: `https://localhost:3000`

2. Log in to the application

3. Navigate to the chat page

4. Send a test message and verify:
   - Request goes through ASP.NET Core proxy
   - Interceptor logs appear in ASP.NET Core console
   - FastAPI receives the request and responds
   - Response appears in the UI

## Next Steps

1. **Streaming Responses**: Implement Server-Sent Events (SSE) for streaming LLM responses
2. **File Uploads**: Add support for uploading documents to chat about
3. **Advanced Features**: Context management, conversation forking, message editing
4. **UI Enhancements**: Markdown rendering, code syntax highlighting, typing indicators
