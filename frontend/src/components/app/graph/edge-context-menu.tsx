import { Button } from '@/components/ui/button'
import { Trash2, MessageCircleQuestion, Eye } from 'lucide-react'
import type { IEdge, INode } from './graph_utils'

interface EdgeContextMenuProps {
  edge: IEdge
  position: { x: number; y: number }
  onPeek?: (edge: IEdge) => void
  onExplain?: (edge: IEdge) => void
  onDelete?: (edge: IEdge) => void
}

export function EdgeContextMenu({
  edge,
  position,
  onPeek,
  onExplain,
  onDelete,
}: EdgeContextMenuProps) {
  const sourceName = (edge.source as INode).name ?? 'Source'
  const targetName = (edge.target as INode).name ?? 'Target'
  const relationshipLabel = `${sourceName} → ${targetName}`

  return (
    <div
      className="absolute z-20 flex flex-col items-center gap-1 rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)'
      }}
    >
      {/* Relationship label */}
      <div className="px-2 py-0.5 text-xs text-muted-foreground whitespace-nowrap">
        {relationshipLabel}
      </div>
      {/* Action buttons */}
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          title="Peek relationship"
          onClick={() => onPeek?.(edge)}
        >
          <Eye className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          title="Explain relationship"
          onClick={() => onExplain?.(edge)}
        >
          <MessageCircleQuestion className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-destructive hover:text-destructive"
          title="Delete edge"
          onClick={() => onDelete?.(edge)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  )
}
