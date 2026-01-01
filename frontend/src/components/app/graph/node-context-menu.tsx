import { Button } from '@/components/ui/button'
import { Expand, Trash2, Link } from 'lucide-react'
import type { INode } from './graph_utils'

interface NodeContextMenuProps {
  node: INode
  position: { x: number; y: number }
  onExpand?: (node: INode) => void
  onLink?: (node: INode) => void
  onDelete?: (node: INode) => void
}

export function NodeContextMenu({
  node,
  position,
  onExpand,
  onLink,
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
      >
        <Expand className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        title="Link to another node"
        onClick={() => onLink?.(node)}
      >
        <Link className="size-4" />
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
