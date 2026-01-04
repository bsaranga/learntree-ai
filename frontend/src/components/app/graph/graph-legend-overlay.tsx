import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import type { NodeType, ThemeMode } from './graph_utils'

const NODE_COLORS_DARK: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#7aa2f7',
  leaf: '#9ece6a',
  shared: '#e0af68',
  hub: '#f7768e',
  sink: '#bb9af7',
}

const NODE_COLORS_LIGHT: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#2e7de9',
  leaf: '#587539',
  shared: '#8c6c3e',
  hub: '#f52a65',
  sink: '#9854f1',
}

const NODE_TYPE_LABELS: Record<Exclude<NodeType, 'static_root'>, string> = {
  root: 'Root',
  leaf: 'Leaf',
  shared: 'Shared',
  hub: 'Hub',
  sink: 'Sink',
}

const NODE_TYPE_DESCRIPTIONS: Record<Exclude<NodeType, 'static_root'>, string> = {
  root: 'Starting point',
  leaf: 'End concept',
  shared: 'Multiple connections',
  hub: 'Central concept',
  sink: 'Destination node',
}

interface GraphLegendOverlayProps {
  theme: ThemeMode
}

export function GraphLegendOverlay({ theme }: GraphLegendOverlayProps) {
  const [isOpen, setIsOpen] = useState(true)
  const colors = theme === 'dark' ? NODE_COLORS_DARK : NODE_COLORS_LIGHT

  const visibleNodeTypes = (Object.keys(NODE_TYPE_LABELS) as Exclude<NodeType, 'static_root'>[])

  return (
    <div className="absolute bottom-4 left-4 z-10">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="rounded-lg border bg-background/95 backdrop-blur-sm shadow-md">
          <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-3 py-2 text-sm font-medium hover:bg-muted/50 transition-colors rounded-lg">
            <span>Legend</span>
            {isOpen ? (
              <ChevronDown className="size-4 text-muted-foreground" />
            ) : (
              <ChevronUp className="size-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="px-3 pb-3 pt-1 space-y-2">
              {visibleNodeTypes.map((type) => (
                <div key={type} className="flex items-center gap-2">
                  <div
                    className="size-3 rounded-full shrink-0"
                    style={{ backgroundColor: colors[type] }}
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium leading-tight">
                      {NODE_TYPE_LABELS[type]}
                    </span>
                    <span className="text-[10px] text-muted-foreground leading-tight">
                      {NODE_TYPE_DESCRIPTIONS[type]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </div>
  )
}
