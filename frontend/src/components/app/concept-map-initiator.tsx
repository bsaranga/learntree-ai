import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { generateUniqueId } from '@/lib/utils'
import { useValidatePrompt, useCreateConceptMap, LLMServiceError } from '@/lib/llm-service'
import { useToast } from '@/hooks/use-toast'
import { ExamplePrompts } from './example-prompts'

export function ConceptMapInitiator() {
  const [prompt, setPrompt] = useState('')
  const navigate = useNavigate()
  const { toast } = useToast()

  const validateMutation = useValidatePrompt()
  const createConceptMapMutation = useCreateConceptMap()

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

        // Prompt is valid, create concept map
        const conceptMapId = generateUniqueId()

        createConceptMapMutation.mutate(
          {
            concept_map_id: conceptMapId,
            user_prompt: prompt.trim(),
          },
          {
            onSuccess: () => {
              // Navigate to concept map view
              navigate({
                to: '/cmap',
                search: { id: conceptMapId },
              });
            },
            onError: (error) => {
              const errorMessage =
                error instanceof LLMServiceError
                  ? error.message
                  : 'Failed to create concept map. Please try again.'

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
          Create New Concept Map
        </h1>
        <p className="text-muted-foreground">
          Describe what you'd like to learn about. LearnTree AI will generate an
          interactive concept map to help you explore the topic.
        </p>
      </div>

      {/* Example Prompts Section */}
      <ExamplePrompts
        onPromptSelect={handlePromptClick}
        disabled={validateMutation.isPending || createConceptMapMutation.isPending}
      />

      {/* Custom Prompt Section */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="prompt">Or write your own prompt:</Label>
          <Textarea
            id="prompt"
            placeholder="e.g., Explain the fundamentals of machine learning, including supervised learning, unsupervised learning, and neural networks..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[120px] resize-none"
            rows={5}
            disabled={validateMutation.isPending || createConceptMapMutation.isPending}
          />
          <p className="text-xs text-muted-foreground">
            Tip: Be specific about what you want to learn. The more detailed your
            prompt, the better the concept map.
          </p>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!prompt.trim() || validateMutation.isPending || createConceptMapMutation.isPending}
          className="w-full"
          size="lg"
        >
          {validateMutation.isPending
            ? 'Validating...'
            : createConceptMapMutation.isPending
              ? 'Creating...'
              : 'Generate Concept Map'}
        </Button>
      </div>
    </div>
  )
}
