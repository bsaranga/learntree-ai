import { useState, useCallback } from 'react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Chat, type SelectedNode } from './chat'
import { Graph, type SelectedGraphNode } from './graph/graph'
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
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null)

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => prev === 'normal' ? 'minimap' : 'normal')
  }, [])

  // For minimap mode: select node visually (used in minimap click)
  const handleMinimapNodeSelect = useCallback((node: SelectedGraphNode | null) => {
    setSelectedNode(node)
  }, [])

  // For normal mode: triggered only when "Explain" is clicked in context menu
  const handleExplainNode = useCallback((node: SelectedGraphNode) => {
    setSelectedNode(node)
  }, [])

  // Clear node selection and return to root conversation
  const handleBackToRoot = useCallback(() => {
    setSelectedNode(null)
  }, [])

  // Minimap mode - Chat with right padding to make space for minimap
  if (viewMode === 'minimap') {
    return (
      <div className="relative h-full w-full border rounded-lg">
        <div className="h-full px-[300px]">
          <Chat
            conceptGraphId={id}
            initialUserPrompt={initialUserPrompt}
            selectedNode={selectedNode}
            onToggleMinimap={toggleViewMode}
            onBackToRoot={handleBackToRoot}
            graphTitle={title}
            domains={domains}
          />
        </div>
        <GraphMinimap id={id} title={title} domains={domains} onExpand={toggleViewMode} onNodeSelect={handleMinimapNodeSelect} />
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
          onExplainNode={handleExplainNode}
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
            selectedNode={selectedNode}
            onCollapse={() => setIsChatCollapsed(true)}
            onBackToRoot={handleBackToRoot}
          />
        </ResizablePanel>
      )}
    </ResizablePanelGroup>
  )
}
