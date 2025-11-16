import { Button } from '@/components/ui/button'
import { MessageSquare } from 'lucide-react'
import { CmapTitleCard } from './cmap-title-card'

interface GraphProps {
  title?: string
  domains?: string[]
  isChatCollapsed?: boolean
  onExpandChat?: () => void
}

export function Graph({
  title = 'Understanding React Hooks',
  domains = ['React', 'JavaScript', 'Frontend'],
  isChatCollapsed = false,
  onExpandChat,
}: GraphProps) {
  return (
    <div className="relative flex items-center justify-center h-full bg-background">
      {/* Title Card - Absolute Position Top Left */}
      <CmapTitleCard title={title} domains={domains} />

      {/* Placeholder Content */}
      <div className="text-center text-muted-foreground">
        <h2 className="text-2xl font-semibold mb-2">Graph View</h2>
        <p className="text-sm">Interactive concept map visualization will appear here</p>
      </div>

      {/* Expand Chat Button - Shows when chat is collapsed */}
      {isChatCollapsed && onExpandChat && (
        <Button
          variant="outline"
          size="icon"
          className="absolute top-4 right-4 z-10"
          onClick={onExpandChat}
        >
          <MessageSquare className="size-4" />
        </Button>
      )}
    </div>
  )
}
