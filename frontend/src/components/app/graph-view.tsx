import { useState } from 'react'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Button } from '@/components/ui/button'
import { MessageSquare } from 'lucide-react'
import { Chat } from './chat'
import { CmapTitleCard } from './cmap-title-card'

export function GraphView() {
  const [isChatCollapsed, setIsChatCollapsed] = useState(false)

  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-full w-full border rounded-lg"
    >
      {/* Graph View Panel - Left Side */}
      <ResizablePanel defaultSize={isChatCollapsed ? 100 : 66.67} minSize={30}>
        <div className="relative flex items-center justify-center h-full bg-background">
          {/* Title Card - Absolute Position Top Left */}
          <CmapTitleCard
            title="Understanding React Hooks"
            domains={['React', 'JavaScript', 'Frontend']}
          />

          {/* Placeholder Content */}
          <div className="text-center text-muted-foreground">
            <h2 className="text-2xl font-semibold mb-2">Graph View</h2>
            <p className="text-sm">Interactive concept map visualization will appear here</p>
          </div>

          {/* Expand Chat Button - Shows when chat is collapsed */}
          {isChatCollapsed && (
            <Button
              variant="outline"
              size="icon"
              className="absolute top-4 right-4 z-10"
              onClick={() => setIsChatCollapsed(false)}
            >
              <MessageSquare className="size-4" />
            </Button>
          )}
        </div>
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
