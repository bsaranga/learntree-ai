import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { generateUniqueId } from '@/lib/utils'
import { useValidatePrompt, useCreateConceptGraph, LLMServiceError } from '@/lib/llm-service'
import { useToast } from '@/hooks/use-toast'
import { ExamplePrompts } from './example-prompts'

export function ConceptGraphInitiator() {
  const [prompt, setPrompt] = useState('')
  const navigate = useNavigate()
  const { toast } = useToast()

  const validateMutation = useValidatePrompt()
  const createConceptGraphMutation = useCreateConceptGraph()

  const handleSubmit = () => {
    if (!prompt.trim()) return

    validateMutation.mutate(prompt.trim(), {
      onSuccess: (validationResult) => {
        if (!validationResult.status) {
          // Show toast with validation error
          toast({
            variant: 'destructive',
            title: 'Invalid Prompt',
            description: validationResult.message,
          })
          return
        }

        // Prompt is valid, create concept graph
        const conceptGraphId = generateUniqueId()

        createConceptGraphMutation.mutate(
          {
            concept_graph_id: conceptGraphId,
            user_prompt: prompt.trim(),
          },
          {
            onSuccess: () => {
              // Navigate to concept graph view
              navigate({
                to: '/kg',
                search: { id: conceptGraphId },
              });
            },
            onError: (error) => {
              const errorMessage =
                error instanceof LLMServiceError
                  ? error.message
                  : 'Something went wrong. Please try again.'

              toast({
                variant: 'destructive',
                title: 'Creation Error',
                description: errorMessage,
              })
            },
          }
        )
      },
      onError: (error) => {
        // Handle network or other errors
        const errorMessage =
          error instanceof LLMServiceError
            ? error.message
            : 'Failed to validate prompt. Please try again.'

        toast({
          variant: 'destructive',
          title: 'Validation Error',
          description: errorMessage,
        })
      },
    })
  }

  const handlePromptClick = (examplePrompt: string) => {
    setPrompt(examplePrompt)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Ctrl+Enter or Cmd+Enter
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="w-full max-w-5xl space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          What would you like to explore?
        </h1>
        <p className="text-muted-foreground">
          Share your curiosity and we'll map out the territory together.
          Every great journey starts with a single question.
        </p>
      </div>

      {/* Example Prompts Section */}
      <ExamplePrompts
        onPromptSelect={handlePromptClick}
        disabled={validateMutation.isPending || createConceptGraphMutation.isPending}
      />

      {/* Custom Prompt Section */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="prompt">Or chart your own path:</Label>
          <Textarea
            id="prompt"
            placeholder="e.g., I want to understand how the human brain learns new skills, from neurons to muscle memory..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[120px] resize-none"
            rows={5}
            disabled={validateMutation.isPending || createConceptGraphMutation.isPending}
          />
          <p className="text-xs text-muted-foreground">
            Tip: The more you share about what fascinates you, the richer your exploration will be.
          </p>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!prompt.trim() || validateMutation.isPending || createConceptGraphMutation.isPending}
          className="w-full"
          size="lg"
        >
          {validateMutation.isPending
            ? 'Preparing...'
            : createConceptGraphMutation.isPending
              ? 'Charting your path...'
              : 'Begin Exploring'}
        </Button>
      </div>
    </div>
  )
}
