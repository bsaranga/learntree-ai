import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { generateUniqueId } from '@/lib/utils'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

function HomePage() {
  const [prompt, setPrompt] = useState('')
  const navigate = useNavigate()

  const handleSubmit = () => {
    if (prompt.trim()) {
      const id = generateUniqueId()
      navigate({
        to: '/cmap',
        search: { id },
      })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Ctrl+Enter or Cmd+Enter
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Create New Concept Map
          </h1>
          <p className="text-muted-foreground">
            Describe what you'd like to learn about. LearnTree AI will generate an
            interactive concept map to help you explore the topic.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">What would you like to explore?</Label>
            <Textarea
              id="prompt"
              placeholder="e.g., Explain the fundamentals of machine learning, including supervised learning, unsupervised learning, and neural networks..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[160px] resize-none"
              rows={6}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Tip: Be specific about what you want to learn. The more detailed your
              prompt, the better the concept map.
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!prompt.trim()}
            className="w-full"
            size="lg"
          >
            Generate Concept Map
          </Button>
        </div>
      </div>
    </div>
  )
}
