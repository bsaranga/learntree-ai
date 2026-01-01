import { Button } from '@/components/ui/button'
import ForceGraph2D from "react-force-graph-2d";
import { Loader2, MessageSquare } from 'lucide-react'
import { CmapTitleCard } from './cmap-title-card'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useInitializeConceptMapStream } from '@/lib/llm-service/conceptmaps'
import { useContainerDimensions } from '@/hooks/use-container-dimensions'
import {
  STATIC_ROOT_ID,
  createStaticRoot,
  createEdge,
  createNode,
  getTextOpacity,
  linkCanvasCustomizer,
  nodeCanvasCustomizer,
  type INode,
  type IEdge,
} from './graph_utils'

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

  const { containerRef, dimensions } = useContainerDimensions<HTMLDivElement>()
  const [initialized, setInitialized] = useState(false);
  const [nodes, setNodes] = useState<INode[]>([createStaticRoot()]);
  const [edges, setEdges] = useState<IEdge[]>([]);
  const currentScaleRef = useRef(1);

  const nodeCanvasObjectWithScaleCapture = useCallback((
    node: INode,
    ctx: CanvasRenderingContext2D,
    globalScale: number
  ) => {
    currentScaleRef.current = globalScale;
    nodeCanvasCustomizer(node, ctx, globalScale);
  }, []);

  const nodeLabel = useCallback((node: INode): string => {
    if (node.data.type === 'static_root') return '';
    const textOpacity = getTextOpacity(currentScaleRef.current);
    return textOpacity < 0.5 ? node.name : '';
  }, []);

  const initialization_reducer = useCallback((chunk: string) => {
    const newNode = createNode(chunk, 'root');
    setNodes((prevNodes) => [...prevNodes, newNode]);
    setEdges((prevEdges) => [...prevEdges, createEdge(STATIC_ROOT_ID, newNode.id)]);
  }, []);

  const { mutate: initializeStream, isPending } = useInitializeConceptMapStream(id, initialization_reducer);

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
            nodeCanvasObject={nodeCanvasObjectWithScaleCapture}
            linkCanvasObject={linkCanvasCustomizer}
            nodeLabel={nodeLabel}
            onNodeClick={node => console.log(node)}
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
