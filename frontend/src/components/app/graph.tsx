// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'
import { Button } from '@/components/ui/button'
import ForceGraph2D from "react-force-graph-2d";
import { Loader2, MessageSquare } from 'lucide-react'
import { CmapTitleCard } from './cmap-title-card'
import { useCallback, useEffect, useState } from 'react'
import { useInitializeConceptMapStream } from '@/lib/llm-service/conceptmaps'
import { useContainerDimensions } from '@/hooks/use-container-dimensions'

const sha256 = new hashes.SHA256;

interface INode {
  id: string,
  name: string,
  data: {
    name: string,
    incoming: number,
    outgoing: number,
    type: NodeType,
    timestamp: string,
    [key: string]: unknown
  },
  [others: string]: unknown
}

interface IEdge {
  id: string,
  source: string | INode,
  target: string | INode,
  data: unknown,
  [others: string]: unknown
}

type NodeType = 'static_root' | 'root' | 'leaf' | 'shared' | 'hub' | 'sink';

interface GraphProps {
  id: string
  title: string
  domains: string[]
  isChatCollapsed?: boolean
  onExpandChat?: () => void
}

function createNode(name: string): INode {
  return {
    id: sha256.hex(name.replace(/\s+/g, '_').toLowerCase()),
    name: name,
    data: {
        name: name,
        incoming: 0,
        outgoing: 0,
        is_root: true,
        type: 'root',
        timestamp: new Date().toISOString()
    }
  }
}

export function Graph({
  id,
  title,
  domains,
  isChatCollapsed = false,
  onExpandChat,
}: GraphProps) {

  const { containerRef, dimensions } = useContainerDimensions<HTMLDivElement>()
  const [initialized, setInitialized] = useState(false);
  const [nodes, setNodes] = useState<INode[]>([]);
  const [edges, setEdges] = useState<IEdge[]>([]);
  
  const reducer = useCallback((chunk: string) => {
    setNodes((prevNodes) => {
      return [...prevNodes, createNode(chunk)];
    });
  }, []);

  const { mutate: initializeStream, isPending } = useInitializeConceptMapStream(id, reducer);

  useEffect(() => {
    const abortController = new AbortController();

    if (!initialized) {
      initializeStream({ signal: abortController.signal }, {
        onSuccess: () => { setInitialized(true); },
      });
    }

    return () => {
      abortController.abort();
    };
  }, [initializeStream, id, initialized]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-background">
      {/* Title Card - Absolute Position Top Left */}
      <CmapTitleCard title={title} domains={domains} />

      {/* Placeholder Content */}
      {isPending ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="size-8 animate-spin" />
            <p className="text-sm">Generating concept map...</p>
          </div>
        </div>
      ) : (
        dimensions.width > 0 && dimensions.height > 0 && (
          <ForceGraph2D
            graphData={{ nodes: nodes, links: edges }}
            width={dimensions.width}
            height={dimensions.height}
          />
        )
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
