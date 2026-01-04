import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Expand, Trash2, MessageCircleQuestion } from 'lucide-react'
import type { INode } from './graph_utils'

interface NodeContextMenuProps {
  node: INode
  isExpanding?: boolean
  position: { x: number; y: number }
  onExpand?: (node: INode) => void
  onExplain?: (node: INode) => void
  onDelete?: (node: INode) => void
}

export function NodeContextMenu({
  node,
  position,
  isExpanding,
  onExpand,
  onExplain,
  onDelete,
}: NodeContextMenuProps) {
  return (
    <div
      className="absolute z-20 flex gap-1 rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{
        left: position.x,
        top: position.y - 50,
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
