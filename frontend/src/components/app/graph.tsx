import { Button } from '@/components/ui/button'
import { Loader2, MessageSquare } from 'lucide-react'
import { CmapTitleCard } from './cmap-title-card'
import { useCallback, useEffect } from 'react'
import { useInitializeConceptMapStream } from '@/lib/llm-service/conceptmaps'

interface GraphProps {
  id: string
  title: string
  domains: string[]
  isChatCollapsed?: boolean
  onExpandChat?: () => void
}

export function Graph({
  id,
  title,
  domains,
  isChatCollapsed = false,
  onExpandChat,
}: GraphProps) {
  
  const reducer = useCallback((chunk: string) => {
    console.log(JSON.parse(chunk))
  }, [])

  const { mutate: initializeStream, isPending } = useInitializeConceptMapStream(id, reducer);

  useEffect(() => {
    const abortController = new AbortController();

    initializeStream({ signal: abortController.signal });

    return () => {
      abortController.abort();
    };
  }, [initializeStream, id]);

  return (
    <div className="relative flex items-center justify-center h-full bg-background">
      {/* Title Card - Absolute Position Top Left */}
      <CmapTitleCard title={title} domains={domains} />

      {/* Placeholder Content */}
      {isPending ? (
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin" />
          <p className="text-sm">Generating concept map...</p>
        </div>
      ) : (
        <div className="text-center text-muted-foreground">
          <h2 className="text-2xl font-semibold mb-2">Graph View</h2>
          <p className="text-sm">Interactive concept map visualization will appear here</p>
        </div>
      )}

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
