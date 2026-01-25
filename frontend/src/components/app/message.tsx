import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism'
import 'katex/dist/katex.min.css'
import type { Components } from 'react-markdown'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface MessageBubbleProps {
  message: Message
}

// Detect if dark mode is active
function useIsDarkMode(): boolean {
  if (typeof window === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const isDark = useIsDarkMode()

  const components: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '')
      const language = match ? match[1] : ''
      const isCodeBlock = match || (typeof children === 'string' && children.includes('\n'))

      if (!isCodeBlock) {
        return (
          <code
            className={cn(
              'px-1.5 py-0.5 rounded text-xs font-mono',
              isUser
                ? 'bg-primary-foreground/20 text-primary-foreground'
                : 'bg-muted-foreground/15 text-foreground'
            )}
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
    // Style links appropriately for chat bubbles
    a({ children, href, ...props }) {
      return (
        <a
          href={href}
          className={cn(
            'underline underline-offset-2',
            isUser ? 'text-primary-foreground/90' : 'text-primary'
          )}
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        >
          {children}
        </a>
      )
    },
    // Adjust list styling for chat context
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
    // Compact paragraph spacing
    p({ children, ...props }) {
      return (
        <p className="my-1 first:mt-0 last:mb-0" {...props}>
          {children}
        </p>
      )
    },
    // Style blockquotes
    blockquote({ children, ...props }) {
      return (
        <blockquote
          className={cn(
            'border-l-2 pl-3 my-2 italic',
            isUser ? 'border-primary-foreground/50' : 'border-muted-foreground/50'
          )}
          {...props}
        >
          {children}
        </blockquote>
      )
    },
    // Style tables
    table({ children, ...props }) {
      return (
        <div className="overflow-x-auto my-2">
          <table className="min-w-full text-xs border-collapse" {...props}>
            {children}
          </table>
        </div>
      )
    },
    th({ children, ...props }) {
      return (
        <th
          className={cn(
            'border px-2 py-1 text-left font-semibold',
            isUser ? 'border-primary-foreground/30' : 'border-border'
          )}
          {...props}
        >
          {children}
        </th>
      )
    },
    td({ children, ...props }) {
      return (
        <td
          className={cn(
            'border px-2 py-1',
            isUser ? 'border-primary-foreground/30' : 'border-border'
          )}
          {...props}
        >
          {children}
        </td>
      )
    },
    // Style headings for chat context
    h1({ children, ...props }) {
      return <h1 className="text-base font-bold my-2 first:mt-0" {...props}>{children}</h1>
    },
    h2({ children, ...props }) {
      return <h2 className="text-sm font-bold my-1.5 first:mt-0" {...props}>{children}</h2>
    },
    h3({ children, ...props }) {
      return <h3 className="text-sm font-semibold my-1 first:mt-0" {...props}>{children}</h3>
    },
    // Style horizontal rules
    hr({ ...props }) {
      return (
        <hr
          className={cn(
            'my-2 border-t',
            isUser ? 'border-primary-foreground/30' : 'border-border'
          )}
          {...props}
        />
      )
    },
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-1 mb-4',
        isUser ? 'items-end' : 'items-start'
      )}
    >
      <div
        className={cn(
          'rounded-lg px-4 py-2 max-w-[85%]',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        )}
      >
        <div className="text-sm break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={components}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
      <span className="text-xs text-muted-foreground px-1">
        {message.timestamp}
      </span>
    </div>
  )
}
