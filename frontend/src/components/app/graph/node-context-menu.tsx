import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Expand, Trash2, MessageCircleQuestion, Eye } from 'lucide-react'
import type { INode } from './graph_utils'

// Offset distance between the node and the context menu (in pixels)
const MENU_OFFSET_Y = 50

interface NodeContextMenuProps {
  node: INode
  isExpanding?: boolean
  position: { x: number; y: number }
  onExpand?: (node: INode) => void
  onExplain?: (node: INode) => void
  onPeek?: (node: INode) => void
  onDelete?: (node: INode) => void
}

export function NodeContextMenu({
  node,
  position,
  isExpanding,
  onExpand,
  onExplain,
  onPeek,
  onDelete,
}: NodeContextMenuProps) {
  return (
    <div
      className="absolute z-20 flex gap-1 rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{
        left: position.x,
        top: position.y - MENU_OFFSET_Y,
        transform: 'translateX(-50%)'
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        title="Expand node"
        onClick={() => onExpand?.(node)}
        disabled={isExpanding}
      >
        {isExpanding ? (
          <Spinner />
        ) : (
          <Expand className="size-4" />
        )}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        title="Peek"
        onClick={() => onPeek?.(node)}
      >
        <Eye className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        title="Explain"
        onClick={() => onExplain?.(node)}
      >
        <MessageCircleQuestion className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 text-destructive hover:text-destructive"
        title="Delete node"
        onClick={() => onDelete?.(node)}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  )
}
