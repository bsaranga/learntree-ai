import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { Chat } from './chat'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
          <Card className="absolute top-4 left-4 bg-transparent border-0 shadow-none w-80 py-0">
            <CardHeader className="px-1">
              <CardTitle className="text-base">Understanding React Hooks</CardTitle>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-xs">
                  React
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  JavaScript
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  Frontend
                </Badge>
              </div>
            </CardHeader>
          </Card>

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
