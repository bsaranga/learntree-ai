import { useRef, useLayoutEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, ArrowRight } from 'lucide-react'
import type { IEdge, INode } from './graph_utils'

// Offset distance from the edge midpoint (in pixels)
const CARD_OFFSET_Y = 60
// Padding for the card (px-4 = 16px on each side) + close button width (24px) + gap (8px)
const CARD_PADDING = 16 + 16 + 24 + 8
// Minimum card width
const MIN_CARD_WIDTH = 200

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

  useLayoutEffect(() => {
    if (titleRef.current) {
      const titleWidth = titleRef.current.scrollWidth
      setCardWidth(Math.max(titleWidth + CARD_PADDING, MIN_CARD_WIDTH))
    }
  }, [source.name, target.name])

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
        <p className="text-muted-foreground min-h-5 text-sm leading-relaxed">
          {content}
          {isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-current" />
          )}
        </p>
      </CardContent>
    </Card>
  )
}
