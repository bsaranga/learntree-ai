import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import type { INode } from './graph_utils'

// Offset distance from the node (in pixels)
const CARD_OFFSET_Y = 60

interface NodePeekCardProps {
  node: INode
  position: { x: number; y: number }
  content: string
  isStreaming?: boolean
  onClose: () => void
}

export function NodePeekCard({
  node,
  position,
  content,
  isStreaming = false,
  onClose,
}: NodePeekCardProps) {
  return (
    <Card
      className="absolute z-30 w-72 gap-2 py-3 shadow-xl"
      style={{
        left: position.x,
        top: position.y + CARD_OFFSET_Y,
        transform: 'translateX(-50%)',
      }}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 py-0">
        <CardTitle className="line-clamp-2 text-sm">{node.name}</CardTitle>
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
        <p className="text-muted-foreground text-sm leading-relaxed">
          {content}
          {isStreaming && (
            <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-current" />
          )}
        </p>
      </CardContent>
    </Card>
  )
}
