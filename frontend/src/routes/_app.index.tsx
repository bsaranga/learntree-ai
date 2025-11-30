import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { generateUniqueId } from '@/lib/utils'
import { useValidatePrompt, LLMServiceError } from '@/lib/llm-service'
import { useToast } from '@/hooks/use-toast'
import {
  Brain,
  Code,
  Database,
  Globe,
  Lightbulb,
  Rocket,
  Heart,
  Music
} from 'lucide-react'

export const Route = createFileRoute('/_app/')({
  component: HomePage,
})

// Predefined example prompts with icons
const examplePrompts = [
  {
    icon: Brain,
    title: 'Machine Learning',
    description: 'Core concepts and algorithms',
    prompt: 'Explain the fundamentals of machine learning, including supervised learning, unsupervised learning, neural networks, and deep learning architectures.',
  },
  {
    icon: Code,
    title: 'Web Development',
    description: 'Frontend and backend basics',
    prompt: 'Teach me about modern web development, covering HTML, CSS, JavaScript, React, Node.js, and RESTful APIs.',
  },
  {
    icon: Database,
    title: 'Data Structures',
    description: 'Common patterns and use cases',
    prompt: 'Explain common data structures including arrays, linked lists, trees, graphs, hash tables, and their time complexities.',
  },
  {
    icon: Globe,
    title: 'Climate Science',
    description: 'Climate change and sustainability',
    prompt: 'Explain climate change, greenhouse gases, renewable energy sources, and sustainable practices for reducing environmental impact.',
  },
  {
    icon: Lightbulb,
    title: 'Quantum Physics',
    description: 'Quantum mechanics basics',
    prompt: 'Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle.',
  },
  {
    icon: Rocket,
    title: 'Space Exploration',
    description: 'Astronomy and space missions',
    prompt: 'Teach me about space exploration, including the solar system, rocket propulsion, satellites, and recent Mars missions.',
  },
  {
    icon: Heart,
    title: 'Human Biology',
    description: 'Anatomy and physiology',
    prompt: 'Explain human biology, including the circulatory system, respiratory system, nervous system, and how organs work together.',
  },
  {
    icon: Music,
    title: 'Music Theory',
    description: 'Fundamentals of music',
    prompt: 'Teach me music theory, covering scales, chords, rhythm, harmony, and how to read sheet music.',
  },
]

function HomePage() {
  const [prompt, setPrompt] = useState('')
  const navigate = useNavigate()
  const { toast } = useToast()

  const validateMutation = useValidatePrompt()

  const handleSubmit = () => {
    if (!prompt.trim()) return

    validateMutation.mutate(prompt.trim(), {
      onSuccess: (validationResult) => {
        if (validationResult.status === 'invalid') {
          // Show toast with validation error
          toast({
            variant: 'destructive',
            title: 'Invalid Prompt',
            description: validationResult.message,
          })
          return
        }

        // Prompt is valid, proceed to concept map
        const id = generateUniqueId()
        navigate({
          to: '/cmap',
          search: { id },
        })
      },
      onError: (error) => {
        // Handle network or other errors
        const errorMessage = error instanceof LLMServiceError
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
    <div className="flex items-center justify-center min-h-screen p-4">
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
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            Try these examples:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {examplePrompts.map((example) => {
              const Icon = example.icon
              return (
                <Card
                  key={example.title}
                  className={`transition-all group ${
                    validateMutation.isPending
                      ? 'opacity-50 cursor-not-allowed'
                      : 'cursor-pointer hover:shadow-md hover:border-primary/50'
                  }`}
                  onClick={() => !validateMutation.isPending && handlePromptClick(example.prompt)}
                >
                  <CardHeader className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-primary/10 p-2 group-hover:bg-primary/20 transition-colors">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <CardTitle className="text-sm font-semibold">
                          {example.title}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {example.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              )
            })}
          </div>
        </div>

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
              disabled={validateMutation.isPending}
            />
            <p className="text-xs text-muted-foreground">
              Tip: Be specific about what you want to learn. The more detailed your
              prompt, the better the concept map.
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!prompt.trim() || validateMutation.isPending}
            className="w-full"
            size="lg"
          >
            {validateMutation.isPending ? 'Validating...' : 'Generate Concept Map'}
          </Button>
        </div>
      </div>
    </div>
  )
}
