import { Button } from '@/components/ui/button'
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import { Loader2, MessageSquare } from 'lucide-react'
import { CmapTitleCard } from '../cmap-title-card'
import { NodeContextMenu } from './node-context-menu'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useInitializeConceptMapStream } from '@/lib/llm-service/conceptmaps'
import { useContainerDimensions } from '@/hooks/use-container-dimensions'
import { useConceptMapInitialized, useSubGraphs } from '@/lib/api/concept-map'
import { useResolvedTheme } from '@/components/theme-provider'
import {
  getTextOpacity,
  linkCanvasCustomizer,
  nodeCanvasCustomizer,
  type INode,
  type IEdge,
  type IGraphChunk,
  type ISubGraph,
} from './graph_utils'

interface GraphProps {
  id: string
  title: string
  domains: string[]
  isChatCollapsed?: boolean
  onExpandChat?: () => void
}

interface NodeContextMenuPosition {
  x: number
  y: number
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
  const [selectedNode, setSelectedNode] = useState<INode | null>(null);
  const [nodeContextMenuPosition, setNodeContextMenuPosition] = useState<NodeContextMenuPosition | null>(null);
  const currentScaleRef = useRef(1);
  const hoveredNodeRef = useRef<INode | null>(null);
  const graphRef = useRef<ForceGraphMethods<INode, IEdge> | undefined>(undefined);
  const theme = useResolvedTheme();

  // Reset state when id changes
  useEffect(() => {
    setInitialized(false);
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    setNodeContextMenuPosition(null);
    hoveredNodeRef.current = null;
  }, [id]);

  const nodeCanvasObjectWithScaleCapture = useCallback((
    node: INode,
    ctx: CanvasRenderingContext2D,
    globalScale: number
  ) => {
    currentScaleRef.current = globalScale;
    const isSelected = selectedNode?.id === node.id;
    const isHovered = hoveredNodeRef.current?.id === node.id;
    const hasSelection = selectedNode !== null;
    nodeCanvasCustomizer(node, ctx, globalScale, isSelected, isHovered, hasSelection, theme);
  }, [selectedNode, theme]);

  const linkCanvasObjectWithSelection = useCallback((
    link: IEdge,
    ctx: CanvasRenderingContext2D,
    globalScale: number
  ) => {
    linkCanvasCustomizer(link, ctx, globalScale, selectedNode?.id ?? null, theme);
  }, [selectedNode, theme]);

  const handleNodeHover = useCallback((node: INode | null) => {
    hoveredNodeRef.current = node;
  }, []);

  const nodeLabel = useCallback((node: INode): string => {
    if (node.data.type === 'static_root') return '';
    const textOpacity = getTextOpacity(currentScaleRef.current);
    return textOpacity < 0.5 ? node.name : '';
  }, []);

  const handleNodeClick = useCallback((node: INode) => {
    if (node.data.type === 'static_root') return;

    // If clicking the same node, deselect it
    if (selectedNode?.id === node.id) {
      setSelectedNode(null);
      setNodeContextMenuPosition(null);
      return;
    }

    // Select the node and calculate popup position
    setSelectedNode(node);

    // Convert graph coordinates to screen coordinates
    if (graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(
        node.x as number,
        node.y as number
      );
      setNodeContextMenuPosition({
        x: screenCoords.x,
        y: screenCoords.y
      });
    }
  }, [selectedNode]);

  const handleBackgroundClick = useCallback(() => {
    setSelectedNode(null);
    setNodeContextMenuPosition(null);
  }, []);

  const handleNodeExpand = useCallback((node: INode) => {
    console.log('Expand:', node.name);
  }, []);

  const handleNodeExplain = useCallback((node: INode) => {
    console.log('Link:', node.name);
  }, []);

  const handleNodeDelete = useCallback((node: INode) => {
    console.log('Delete:', node.name);
  }, []);

  const initialization_reducer = useCallback((chunk: string) => {
    const incomingGraphChunk = JSON.parse(chunk) as IGraphChunk;
    setNodes((prevNodes) => [...prevNodes, incomingGraphChunk.node]);
    if (incomingGraphChunk.edge != null) {
      setEdges((prevEdges) => [...prevEdges, incomingGraphChunk.edge!]);
    }
  }, []);

  const { mutate: initializeStream, isPending: isInitializing } = useInitializeConceptMapStream(id, initialization_reducer);

  const { data: cmapInitialized, isLoading: isCheckingCmapInitialization } = useConceptMapInitialized(id);

  const { data: subGraphs, isLoading: isLoadingSubGraphs } = useSubGraphs(id, {
    enabled: initialized,
  });

  useEffect(() => {
    if (!subGraphs) return;
    const parsedSubGraphs: ISubGraph[] = subGraphs?.map((subGraph) => JSON.parse(subGraph));
    parsedSubGraphs.forEach((subGraph) => {
      setNodes(subGraph.nodes);
      setEdges(subGraph.edges);
    });
  }, [subGraphs]);

  useEffect(() => {
    if (isCheckingCmapInitialization || initialized) return;

    if (cmapInitialized === false) {
      const abortController = new AbortController();
      initializeStream({ signal: abortController.signal }, {
        onSuccess: () => {
          setInitialized(true);
        },
      });
      return () => {
        abortController.abort();
      };
    } else if (cmapInitialized === true) {
      setInitialized(true);
    }
  }, [cmapInitialized, isCheckingCmapInitialization, initializeStream, initialized]);

  const isPending = isCheckingCmapInitialization || isInitializing || isLoadingSubGraphs;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-background">
      <div className='absolute right-0 bottom-0 z-50'>
        <Button onClick={() => {
          console.log(nodes);
          console.log(edges);
        }}>Debug</Button>
      </div>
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
            ref={graphRef}
            minZoom={0.15}
            maxZoom={5}
            graphData={{ nodes: nodes, links: edges }}
            width={dimensions.width}
            height={dimensions.height}
            nodeCanvasObject={nodeCanvasObjectWithScaleCapture}
            linkCanvasObject={linkCanvasObjectWithSelection}
            nodeLabel={nodeLabel}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            onBackgroundClick={handleBackgroundClick}
            autoPauseRedraw={false}
            d3VelocityDecay={0.44}
            nodeRelSize={15}
            linkHoverPrecision={20}
          />
        )
      )}

      {/* Node Context Menu */}
      {selectedNode && nodeContextMenuPosition && (
        <NodeContextMenu
          node={selectedNode}
          position={nodeContextMenuPosition}
          onExpand={handleNodeExpand}
          onExplain={handleNodeExplain}
          onDelete={handleNodeDelete}
        />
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
