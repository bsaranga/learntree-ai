import { useEffect, useRef, useState } from 'react'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Brain,
  Code,
  Database,
  Globe,
  Lightbulb,
  Rocket,
  Heart,
  Music,
  type LucideIcon,
} from 'lucide-react'

interface ExamplePrompt {
  icon: LucideIcon
  title: string
  description: string
  prompt: string
}

interface ExamplePromptsProps {
  onPromptSelect: (prompt: string) => void
  disabled?: boolean
}

const examplePrompts: ExamplePrompt[] = [
  {
    icon: Brain,
    title: 'Machine Learning',
    description: 'Core concepts and algorithms',
    prompt:
      'Explain the fundamentals of machine learning, including supervised learning, unsupervised learning, neural networks, and deep learning architectures.',
  },
  {
    icon: Code,
    title: 'Web Development',
    description: 'Frontend and backend basics',
    prompt:
      'Teach me about modern web development, covering HTML, CSS, JavaScript, React, Node.js, and RESTful APIs.',
  },
  {
    icon: Database,
    title: 'Data Structures',
    description: 'Common patterns and use cases',
    prompt:
      'Explain common data structures including arrays, linked lists, trees, graphs, hash tables, and their time complexities.',
  },
  {
    icon: Globe,
    title: 'Climate Science',
    description: 'Climate change and sustainability',
    prompt:
      'Explain climate change, greenhouse gases, renewable energy sources, and sustainable practices for reducing environmental impact.',
  },
  {
    icon: Lightbulb,
    title: 'Quantum Physics',
    description: 'Quantum mechanics basics',
    prompt:
      'Introduce quantum mechanics, covering wave-particle duality, quantum entanglement, superposition, and the uncertainty principle.',
  },
  {
    icon: Rocket,
    title: 'Space Exploration',
    description: 'Astronomy and space missions',
    prompt:
      'Teach me about space exploration, including the solar system, rocket propulsion, satellites, and recent Mars missions.',
  },
  {
    icon: Heart,
    title: 'Human Biology',
    description: 'Anatomy and physiology',
    prompt:
      'Explain human biology, including the circulatory system, respiratory system, nervous system, and how organs work together.',
  },
  {
    icon: Music,
    title: 'Music Theory',
    description: 'Fundamentals of music',
    prompt:
      'Teach me music theory, covering scales, chords, rhythm, harmony, and how to read sheet music.',
  },
]

export function ExamplePrompts({ onPromptSelect, disabled = false }: ExamplePromptsProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const pauseTimeoutRef = useRef<number | null>(null)
  const lastWrapTime = useRef<number>(0)

  // Duplicate the items to create seamless infinite scroll
  const duplicatedPrompts = [...examplePrompts, ...examplePrompts]

  // Set initial scroll position to prevent seeing the jump on first wrap
  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current
      // Wait for layout to complete
      setTimeout(() => {
        // Start in the middle of the first set to have room in both directions
        const singleSetWidth = container.scrollWidth / 2
        container.scrollLeft = singleSetWidth / 2
      }, 0)
    }
  }, [])

  // Auto-scroll effect using JavaScript instead of CSS animation
  useEffect(() => {
    const shouldPause = isPaused || isHovered
    if (!scrollContainerRef.current || shouldPause) return

    const container = scrollContainerRef.current
    let animationFrameId: number

    const autoScroll = () => {
      if (container) {
        // Scroll by 0.5 pixels per frame for smooth movement
        container.scrollLeft += 0.5
      }
      animationFrameId = requestAnimationFrame(autoScroll)
    }

    animationFrameId = requestAnimationFrame(autoScroll)

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [isPaused, isHovered])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) {
        clearTimeout(pauseTimeoutRef.current)
      }
    }
  }, [])

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300 // Width of one card plus padding
      const currentScroll = scrollContainerRef.current.scrollLeft
      const targetScroll =
        direction === 'left'
          ? currentScroll - scrollAmount
          : currentScroll + scrollAmount

      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth',
      })

      // Clear any existing timeout
      if (pauseTimeoutRef.current) {
        clearTimeout(pauseTimeoutRef.current)
      }

      // Pause animation temporarily when manually scrolling
      setIsPaused(true)
      pauseTimeoutRef.current = setTimeout(() => {
        setIsPaused(false)
        pauseTimeoutRef.current = null
      }, 2000)
    }
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  // Handle infinite scroll wrapping
  const handleScroll = () => {
    if (!scrollContainerRef.current) return

    const container = scrollContainerRef.current
    const scrollLeft = container.scrollLeft
    const scrollWidth = container.scrollWidth
    const now = Date.now()

    // Debounce wrapping to prevent rapid consecutive wraps
    // Only wrap if at least 100ms has passed since last wrap
    if (now - lastWrapTime.current < 100) {
      return
    }

    // Calculate the width of one set of items (half the total since we duplicated)
    const singleSetWidth = scrollWidth / 2

    // Small threshold to prevent immediate re-triggering
    const threshold = 10

    // If scrolled past the midpoint (end of first set), wrap back to start
    if (scrollLeft >= singleSetWidth + threshold) {
      container.scrollLeft = scrollLeft - singleSetWidth
      lastWrapTime.current = now
    }
    // If scrolled before the start, wrap to the end of first set
    else if (scrollLeft <= threshold) {
      container.scrollLeft = scrollLeft + singleSetWidth
      lastWrapTime.current = now
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">
        Try these examples:
      </p>
      <div className="relative group/carousel">
        {/* Left Control */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover/carousel:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm hover:bg-background/90"
          onClick={() => scroll('left')}
          disabled={disabled}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        {/* Right Control */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover/carousel:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm hover:bg-background/90"
          onClick={() => scroll('right')}
          disabled={disabled}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>

        <div className="relative overflow-hidden">
          {/* Gradient overlays for fade effect */}
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          {/* Scrolling container */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="flex overflow-x-scroll scrollbar-hide"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {duplicatedPrompts.map((example, index) => {
              const Icon = example.icon
              return (
                <div
                  key={`${example.title}-${index}`}
                  className="flex-none w-72 px-2"
                >
                  <Card
                    className={`transition-all group h-full ${
                      disabled
                        ? 'opacity-50 cursor-not-allowed'
                        : 'cursor-pointer hover:shadow-md hover:border-primary/50'
                    }`}
                    onClick={() => !disabled && onPromptSelect(example.prompt)}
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
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
