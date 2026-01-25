import { useState, useCallback } from 'react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Chat } from './chat'
import { Graph } from './graph/graph'
import { GraphMinimap } from './graph/graph-minimap'

type ViewMode = 'normal' | 'minimap'

interface GraphViewProps {
  id: string
  title: string
  domains: string[]
  initialUserPrompt: string
}

export function GraphView({ id, title, domains, initialUserPrompt }: GraphViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('normal')
  const [isChatCollapsed, setIsChatCollapsed] = useState(false)

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => prev === 'normal' ? 'minimap' : 'normal')
  }, [])

  // Minimap mode - Chat with right padding to make space for minimap
  if (viewMode === 'minimap') {
    return (
      <div className="relative h-full w-full border rounded-lg">
        <div className="h-full px-[300px]">
          <Chat
            conceptGraphId={id}
            initialUserPrompt={initialUserPrompt}
            onToggleMinimap={toggleViewMode}
          />
        </div>
        <GraphMinimap id={id} title={title} domains={domains} onExpand={toggleViewMode} />
      </div>
    )
  }

  // Normal mode - Resizable panels with collapsible chat
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-full w-full border rounded-lg"
    >
      {/* Graph View Panel - Left Side */}
      <ResizablePanel defaultSize={isChatCollapsed ? 100 : 66.67} minSize={30}>
        <Graph
          id={id}
          title={title}
          domains={domains}
          onToggleMinimap={toggleViewMode}
          isChatCollapsed={isChatCollapsed}
          onExpandChat={() => setIsChatCollapsed(false)}
        />
      </ResizablePanel>

      {/* Resizable Handle - Only show when chat is not collapsed */}
      {!isChatCollapsed && <ResizableHandle withHandle />}

      {/* Chat Panel - Right Side - Only render when not collapsed */}
      {!isChatCollapsed && (
        <ResizablePanel defaultSize={33.33} minSize={20}>
          <Chat
            conceptGraphId={id}
            initialUserPrompt={initialUserPrompt}
            onCollapse={() => setIsChatCollapsed(true)}
          />
        </ResizablePanel>
      )}
    </ResizablePanelGroup>
  )
}
