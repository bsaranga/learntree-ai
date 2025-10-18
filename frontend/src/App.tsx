import { useSearch } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function App() {
  const { chatId } = useSearch({ from: '/_app/' })

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>LearnTree AI - Concept Map Generator</CardTitle>
          <CardDescription>
            {chatId
              ? `Viewing chat: ${chatId}`
              : 'Select a chat from the sidebar or start a new conversation'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {chatId ? (
            <div className="rounded-lg border bg-muted/50 p-6">
              <p className="text-sm text-muted-foreground text-center">
                Chat content for <code className="bg-background px-2 py-1 rounded">{chatId}</code> will be displayed here
              </p>
            </div>
          ) : (
            <div className="rounded-lg border bg-muted/50 p-6">
              <p className="text-sm text-muted-foreground text-center">
                Start a new chat or select an existing one from the sidebar
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default App
