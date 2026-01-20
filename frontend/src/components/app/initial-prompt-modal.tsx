import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

interface InitialPromptModalProps {
  open: boolean
  onSubmit: (prompt: string) => void
}

export function InitialPromptModal({ open, onSubmit }: InitialPromptModalProps) {
  const [prompt, setPrompt] = useState('')

  const handleSubmit = () => {
    if (prompt.trim()) {
      onSubmit(prompt.trim())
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
    <Dialog open={open}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Knowledge Graph</DialogTitle>
          <DialogDescription>
            Describe what you'd like to learn about. LearnTree AI will generate an
            interactive knowledge graph to help you explore the topic.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="prompt">What would you like to explore?</Label>
            <Textarea
              id="prompt"
              placeholder="e.g., Explain the fundamentals of machine learning, including supervised learning, unsupervised learning, and neural networks..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[120px] resize-none"
              rows={5}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Tip: Be specific about what you want to learn. The more detailed your
              prompt, the better the knowledge graph.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={!prompt.trim()}>
            Generate Knowledge Graph
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
