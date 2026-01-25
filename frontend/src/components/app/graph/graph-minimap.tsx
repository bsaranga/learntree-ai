import { Button } from '@/components/ui/button'
import { Maximize2 } from 'lucide-react'
import { Graph, type SelectedGraphNode } from './graph'

interface GraphMinimapProps {
  id: string
  title: string
  domains: string[]
  onExpand: () => void
  onNodeSelect?: (node: SelectedGraphNode | null) => void
}

export function GraphMinimap({ id, title, domains, onExpand, onNodeSelect }: GraphMinimapProps) {
  return (
    <div className="absolute bottom-4 right-4 z-40 overflow-hidden rounded-lg border bg-background/95 shadow-lg backdrop-blur-sm w-[280px] h-[200px]">
      {/* Expand Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 z-50 size-6"
        onClick={onExpand}
        title="Expand graph view"
      >
        <Maximize2 className="size-3" />
      </Button>

      {/* Graph in minimap mode */}
      <Graph id={id} title={title} domains={domains} isMinimap onNodeSelect={onNodeSelect} />
    </div>
  )
}
