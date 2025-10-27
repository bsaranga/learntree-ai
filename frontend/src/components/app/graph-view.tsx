import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Chat } from './chat'
import { CmapTitleCard } from './cmap-title-card'

export function GraphView() {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-full w-full border rounded-lg"
    >
      {/* Graph View Panel - Left Side (2/3) */}
      <ResizablePanel defaultSize={66.67} minSize={30}>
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
        </div>
      </ResizablePanel>

      {/* Resizable Handle */}
      <ResizableHandle withHandle />

      {/* Chat Panel - Right Side (1/3) */}
      <ResizablePanel defaultSize={33.33} minSize={20}>
        <Chat />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
