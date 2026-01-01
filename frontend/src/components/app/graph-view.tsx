import { useState } from 'react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Chat } from './chat'
import { Graph } from './graph/graph'

interface GraphViewProps {
  id: string
  title: string
  domains: string[]
}

export function GraphView({ id, title, domains }: GraphViewProps) {
  const [isChatCollapsed, setIsChatCollapsed] = useState(true);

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
          isChatCollapsed={isChatCollapsed}
          onExpandChat={() => setIsChatCollapsed(false)}
        />
      </ResizablePanel>

      {/* Resizable Handle - Only show when chat is not collapsed */}
      {!isChatCollapsed && <ResizableHandle withHandle />}

      {/* Chat Panel - Right Side (1/3) - Only render when not collapsed */}
      {!isChatCollapsed && (
        <ResizablePanel defaultSize={33.33} minSize={20}>
          <Chat onCollapse={() => setIsChatCollapsed(true)} />
        </ResizablePanel>
      )}
    </ResizablePanelGroup>
  )
}
