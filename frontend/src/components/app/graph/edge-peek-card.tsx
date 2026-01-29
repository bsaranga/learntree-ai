import { useRef, useLayoutEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, ArrowRight } from 'lucide-react'
import type { IEdge, INode } from './graph_utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { cn } from '@/lib/utils'
import type { Components } from 'react-markdown'
import 'katex/dist/katex.min.css'

// Offset distance from the edge midpoint (in pixels)
const CARD_OFFSET_Y = 60
// Padding for the card (px-4 = 16px on each side) + close button width (24px) + gap (8px)
const CARD_PADDING = 16 + 16 + 24 + 8
// Minimum card width
const MIN_CARD_WIDTH = 200

// Detect if dark mode is active
function useIsDarkMode(): boolean {
  if (typeof window === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

interface EdgePeekCardProps {
  edge: IEdge
  position: { x: number; y: number }
  content: string
  isStreaming?: boolean
  onClose: () => void
}

export function EdgePeekCard({
  edge,
  position,
  content,
  isStreaming = false,
  onClose,
}: EdgePeekCardProps) {
  const source = edge.source as INode
  const target = edge.target as INode
  const titleRef = useRef<HTMLDivElement>(null)
  const [cardWidth, setCardWidth] = useState<number>(MIN_CARD_WIDTH)
  const isDark = useIsDarkMode()

  useLayoutEffect(() => {
    if (titleRef.current) {
      const titleWidth = titleRef.current.scrollWidth
      setCardWidth(Math.max(titleWidth + CARD_PADDING, MIN_CARD_WIDTH))
    }
  }, [source.name, target.name])

  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '')
      const language = match ? match[1] : ''
      const isCodeBlock = match || (typeof children === 'string' && children.includes('\n'))

      if (!isCodeBlock) {
        return (
          <code
            className="px-1.5 py-0.5 rounded text-xs font-mono bg-muted-foreground/15 text-foreground"
            {...props}
          >
            {children}
          </code>
        )
      }

      return (
        <SyntaxHighlighter
          style={isDark ? oneDark : oneLight}
          language={language || 'text'}
          PreTag="div"
          customStyle={{
            margin: 0,
            borderRadius: '0.375rem',
            fontSize: '0.75rem',
          }}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      )
    },
    a({ children, href, ...props }) {
      return (
        <a
          href={href}
          className="underline underline-offset-2 text-primary"
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        >
          {children}
        </a>
      )
    },
    ul({ children, ...props }) {
      return (
        <ul className="list-disc list-inside my-1 space-y-0.5" {...props}>
          {children}
        </ul>
      )
    },
    ol({ children, ...props }) {
      return (
        <ol className="list-decimal list-inside my-1 space-y-0.5" {...props}>
          {children}
        </ol>
      )
    },
    p({ children, ...props }) {
      return (
        <p className="my-1 first:mt-0 last:mb-0" {...props}>
          {children}
        </p>
      )
    },
    blockquote({ children, ...props }) {
      return (
        <blockquote
          className="border-l-2 pl-3 my-2 italic border-muted-foreground/50"
          {...props}
        >
          {children}
        </blockquote>
      )
    },
    h1({ children, ...props }) {
      return <h1 className="text-base font-bold my-2 first:mt-0" {...props}>{children}</h1>
    },
    h2({ children, ...props }) {
      return <h2 className="text-sm font-bold my-1.5 first:mt-0" {...props}>{children}</h2>
    },
    h3({ children, ...props }) {
      return <h3 className="text-sm font-semibold my-1 first:mt-0" {...props}>{children}</h3>
    },
    hr({ ...props }) {
      return <hr className="my-2 border-t border-border" {...props} />
    },
  }

  return (
    <Card
      className="absolute z-30 gap-2 py-3 shadow-xl"
      style={{
        left: position.x,
        top: position.y + CARD_OFFSET_Y,
        transform: 'translateX(-50%)',
        width: cardWidth,
      }}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 px-4 py-0">
        <CardTitle ref={titleRef} className="flex items-center gap-1.5 whitespace-nowrap text-sm">
          <span>{source.name}</span>
          <ArrowRight className="size-3 shrink-0 text-muted-foreground" />
          <span>{target.name}</span>
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="size-6 shrink-0"
          onClick={onClose}
        >
          <X className="size-3" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 py-0">
        <div className={cn(
          "text-muted-foreground min-h-5 text-sm leading-relaxed",
          isStreaming && "[&>*:last-child]:inline"
        )}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={components}
          >
            {content}
          </ReactMarkdown>
          {isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-current" />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
