import { Button } from '@/components/ui/button'
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import { Loader2, Minimize2, MessageSquare, ArrowRightToLine } from 'lucide-react'
import { ConceptGraphTitleCard } from '../cg-title-card'
import { GraphContextMenuOverlay, type GraphContextMenuOverlayHandle } from './graph-context-menu-overlay'
import { GraphLegendOverlay } from './graph-legend-overlay'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useExpandConcept, useGraphData, useInitializeSubGraph, usePeekConcept, usePeekEdge } from '@/lib/llm-service/concept-graphs'
import { useContainerDimensions } from '@/hooks/use-container-dimensions'
import { useResolvedTheme } from '@/components/theme-provider'
import {
  getTextOpacity,
  getEdgeMidpoint,
  linkCanvasCustomizer,
  nodeCanvasCustomizer,
  SubGraphCommand,
  type INode,
  type IEdge,
  type SubGraphChunkCommand,
} from './graph_utils'

// ConceptNode and ConceptEdge are extensible versions of the API schema types
// They allow additional properties that may be added at runtime (e.g., by force-graph)
type ConceptNode = INode
type ConceptEdge = IEdge

const DEBUG_GRAPH = false;

// Memoized ForceGraph2D that only re-renders when relevant props change
const MemoizedForceGraph2D = memo(ForceGraph2D) as typeof ForceGraph2D;

export interface SelectedGraphNode {
  id: string
  name: string
}

interface GraphProps {
  id: string
  title: string
  domains: string[]
  isMinimap?: boolean
  onToggleMinimap?: () => void
  isChatCollapsed?: boolean
  onExpandChat?: () => void
  onCollapseChat?: () => void
  /** Called when a node is clicked to load its chat (no explanation generated) */
  onNodeSelect?: (node: SelectedGraphNode | null) => void
  /** Called when user clicks "Explain" button in context menu (generates explanation) */
  onExplainNode?: (node: SelectedGraphNode) => void
}

export function Graph({
  id,
  title,
  domains,
  isMinimap = false,
  onToggleMinimap,
  isChatCollapsed = false,
  onExpandChat,
  onCollapseChat,
  onNodeSelect,
  onExplainNode,
}: GraphProps) {

  const { containerRef, dimensions } = useContainerDimensions<HTMLDivElement>()
  const [nodes, setNodes] = useState<ConceptNode[]>([]);
  const [edges, setEdges] = useState<ConceptEdge[]>([]);
  const [minimapSelectedNodeId, setMinimapSelectedNodeId] = useState<string | null>(null);
  const currentScaleRef = useRef(1);
  const hoveredNodeRef = useRef<ConceptNode | null>(null);
  const hoveredEdgeRef = useRef<ConceptEdge | null>(null);
  const graphRef = useRef<ForceGraphMethods<ConceptNode, ConceptEdge> | undefined>(undefined);
  const contextMenuOverlayRef = useRef<GraphContextMenuOverlayHandle>(null);
  const expansionAnchorRef = useRef<ConceptNode | null>(null);
  const firstChunkArrivedRef = useRef(false);
  const theme = useResolvedTheme();

  // Reset state when id changes
  useEffect(() => {
    setNodes([]);
    setEdges([]);
    contextMenuOverlayRef.current?.hideContextMenu();
    hoveredNodeRef.current = null;
    hoveredEdgeRef.current = null;
  }, [id]);

  function resetUIState() {
    contextMenuOverlayRef.current?.hideContextMenu();
    hoveredNodeRef.current = null;
  }

  const subGraphStreamReducer = useCallback((chunk: string) => {
    
    if (!firstChunkArrivedRef.current)
      firstChunkArrivedRef.current = true;

    const { command, chunk: graphChunk } = JSON.parse(chunk) as SubGraphChunkCommand;

    switch (command) {
      case SubGraphCommand.ADD:
        if (graphChunk.node != null) {
          const newNode = graphChunk.node!;

          // If expanding from an anchor node, position new node in its vicinity
          const anchor = expansionAnchorRef.current;
          if (anchor && anchor.x !== undefined && anchor.y !== undefined) {
            const radius = 50; // Distance from anchor node in graph coordinates
            const randomAngle = Math.random() * 2 * Math.PI;
            newNode.x = (anchor.x as number) + radius * Math.cos(randomAngle);
            newNode.y = (anchor.y as number) + radius * Math.sin(randomAngle);
          }

          setNodes((prevNodes) => [...prevNodes, newNode]);
        }

        if (graphChunk.edge != null) {
          setEdges((prevEdges) => [...prevEdges, graphChunk.edge!]);
        }
        break;
      case SubGraphCommand.UPDATE:
        setNodes((prevNodes) => {
          const nodeToUpdate = prevNodes.find((n) => n.id === graphChunk.node.id);
          if (nodeToUpdate) {
            // Mutate in place to preserve edge references (edges hold node object refs after force graph init)
            nodeToUpdate.name = graphChunk.node.name;
            nodeToUpdate.data = graphChunk.node.data;
          }
          // Return new array to trigger re-render
          return [...prevNodes];
        });
        if (graphChunk.edge != null) {
          setEdges((prevEdges) =>
            prevEdges.map((e) => (e.id === graphChunk.edge!.id ? graphChunk.edge! : e))
          );
        }
        break;
      case SubGraphCommand.DELETE:
        setNodes((prevNodes) => prevNodes.filter((n) => n.id !== graphChunk.node.id));
        if (graphChunk.edge != null) {
          setEdges((prevEdges) => prevEdges.filter((e) => e.id !== graphChunk.edge!.id));
        }
        break;
    }
  }, []);

  const { data: subGraphs, isLoading: isLoadingSubGraphs, isFetching: isFetchingSubGraphs } = useGraphData(id);

  const { mutate: initializeSubGraph, isPending: isInitializingSubGraph } = useInitializeSubGraph(id, subGraphStreamReducer, () => firstChunkArrivedRef.current = false);

  const { mutate: expandConcept, isPending: isExpandingConcept } = useExpandConcept(id, subGraphStreamReducer);

  // Create a ref to accumulate peek content since we can't access state in the reducer
  const peekContentRef = useRef('');

  const peekStreamReducer = useCallback((chunk: string) => {
    peekContentRef.current = chunk;
    contextMenuOverlayRef.current?.updatePeekContent(peekContentRef.current);
  }, []);

  const { mutate: peekConcept } = usePeekConcept(id, peekStreamReducer);

  const edgePeekContentRef = useRef('');

  const edgePeekStreamReducer = useCallback((chunk: string) => {
    edgePeekContentRef.current = chunk;
    contextMenuOverlayRef.current?.updateEdgePeekContent(edgePeekContentRef.current);
  }, []);

  const { mutate: peekEdge } = usePeekEdge(id, edgePeekStreamReducer);

  useEffect(() => {
    if (!subGraphs) return;

    if (subGraphs.nodes.length === 0) {
      return;
    }
    
    setNodes(subGraphs.nodes);
    setEdges(subGraphs.edges);
  }, [subGraphs]);

  useEffect(() => {
    const abortController = new AbortController();
    
    if (isFetchingSubGraphs) {
      return;
    }

    if (subGraphs !== undefined && subGraphs.nodes.length === 0) {
      initializeSubGraph({ signal: abortController.signal }, {
        onSuccess: () => {
          console.log('Concept graph initialization stream completed.');
        },
      });
    }

    return () => {
      abortController.abort();
    };
  }, [isFetchingSubGraphs, subGraphs, initializeSubGraph]);

  useEffect(() => {
    if (!isExpandingConcept) {
      resetUIState();
      expansionAnchorRef.current = null;
    }
  }, [isExpandingConcept])

  const isPending =  (isInitializingSubGraph || isLoadingSubGraphs) && firstChunkArrivedRef.current === false;

  // Memoize graphData to prevent unnecessary ForceGraph2D re-renders
  const graphData = useMemo(() => ({ nodes, links: edges }), [nodes, edges]);

  const nodeCanvasObjectWithScaleCapture = useCallback((
    node: INode,
    ctx: CanvasRenderingContext2D,
    globalScale: number
  ) => {
    currentScaleRef.current = globalScale;
    // In minimap mode, use local state for selection; otherwise use context menu overlay
    const selectedNode = isMinimap ? null : contextMenuOverlayRef.current?.getSelectedNode();
    const isSelected = isMinimap ? minimapSelectedNodeId === node.id : selectedNode?.id === node.id;
    
    const isHovered = hoveredNodeRef.current?.id === node.id;
    const hasSelection = isMinimap ? minimapSelectedNodeId !== null : (selectedNode !== null && selectedNode !== undefined);
    
    nodeCanvasCustomizer(node, ctx, globalScale, isSelected, isHovered, hasSelection, theme, isMinimap);
  }, [theme, isMinimap, minimapSelectedNodeId]);

  const linkCanvasObjectWithSelection = useCallback((
    link: IEdge,
    ctx: CanvasRenderingContext2D,
    globalScale: number
  ) => {
    const selectedNode = contextMenuOverlayRef.current?.getSelectedNode();
    const selectedEdge = contextMenuOverlayRef.current?.getSelectedEdge();
    const hoveredEdge = hoveredEdgeRef.current;
    linkCanvasCustomizer(link, ctx, globalScale, selectedNode?.id ?? null, selectedEdge?.id ?? null, hoveredEdge?.id ?? null, theme);
  }, [theme]);

  const handleNodeHover = useCallback((node: INode | null) => {
    hoveredNodeRef.current = node;
  }, []);

  const handleLinkHover = useCallback((link: IEdge | null) => {
    // Don't highlight edges connected to static_root
    if (link) {
      const source = link.source as INode;
      const target = link.target as INode;
      if (source.data?.type === 'static_root' || target.data?.type === 'static_root') {
        hoveredEdgeRef.current = null;
        return;
      }
    }
    hoveredEdgeRef.current = link;
  }, []);

  const nodeLabel = useCallback((node: INode): string => {
    if (node.data.type === 'static_root') return '';
    const textOpacity = getTextOpacity(currentScaleRef.current, node.data.type);
    return textOpacity < 0.5 ? node.name : '';
  }, []);

  const handleNodeClick = useCallback((node: INode) => {
    if (node.data.type === 'static_root') return;

    const selectedNode = contextMenuOverlayRef.current?.getSelectedNode();

    // If clicking the same node, deselect it and return to root chat
    if (selectedNode?.id === node.id) {
      contextMenuOverlayRef.current?.hideContextMenu();
      return;
    }

    // Convert graph coordinates to screen coordinates and show context menu
    // showContextMenu also hides edge context menu automatically
    if (graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(
        node.x as number,
        node.y as number
      );
      contextMenuOverlayRef.current?.showContextMenu(node, {
        x: screenCoords.x,
        y: screenCoords.y
      });
    }

    // Also load the node's chat view (without generating explanation)
    onNodeSelect?.({ id: node.id, name: node.name });
  }, [onNodeSelect]);

  const handleBackgroundClick = useCallback(() => {
    contextMenuOverlayRef.current?.hideContextMenu();
    contextMenuOverlayRef.current?.hideEdgeContextMenu();
  }, []);

  // Minimap-specific click handler: toggle selection without context menu
  const handleMinimapNodeClick = useCallback((node: INode) => {
    if (node.data.type === 'static_root') return;

    // Toggle selection
    const isDeselecting = minimapSelectedNodeId === node.id;
    setMinimapSelectedNodeId(isDeselecting ? null : node.id);

    // Notify parent about selection change
    onNodeSelect?.(isDeselecting ? null : { id: node.id, name: node.name });
  }, [minimapSelectedNodeId, onNodeSelect]);

  const handleMinimapBackgroundClick = useCallback(() => {
    setMinimapSelectedNodeId(null);
    onNodeSelect?.(null);
  }, [onNodeSelect]);

  const handleLinkClick = useCallback((link: IEdge) => {
    const source = link.source as INode;
    const target = link.target as INode;

    // Don't select edges connected to static_root
    if (source.data?.type === 'static_root' || target.data?.type === 'static_root') {
      return;
    }

    const selectedEdge = contextMenuOverlayRef.current?.getSelectedEdge();

    // If clicking the same edge, deselect it
    if (selectedEdge?.id === link.id) {
      contextMenuOverlayRef.current?.hideEdgeContextMenu();
      return;
    }

    // Calculate edge midpoint and convert to screen coordinates
    const midpoint = getEdgeMidpoint(link);
    if (midpoint && graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(midpoint.x, midpoint.y);
      contextMenuOverlayRef.current?.showEdgeContextMenu(link, {
        x: screenCoords.x,
        y: screenCoords.y
      });
    }
  }, []);

  // Update context menu and peek card positions when graph is panned/zoomed or nodes move
  const updateContextMenuPosition = useCallback(() => {
    const selectedNode = contextMenuOverlayRef.current?.getSelectedNode();
    if (selectedNode && graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(
        selectedNode.x as number,
        selectedNode.y as number
      );
      contextMenuOverlayRef.current?.updatePosition({
        x: screenCoords.x,
        y: screenCoords.y
      });
    }

    // Also update peek card position if visible
    const peekNode = contextMenuOverlayRef.current?.getPeekNode();
    if (peekNode && graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(
        peekNode.x as number,
        peekNode.y as number
      );
      contextMenuOverlayRef.current?.updatePeekPosition({
        x: screenCoords.x,
        y: screenCoords.y
      });
    }

    // Also update edge context menu position if visible
    const selectedEdge = contextMenuOverlayRef.current?.getSelectedEdge();
    if (selectedEdge && graphRef.current) {
      const midpoint = getEdgeMidpoint(selectedEdge);
      if (midpoint) {
        const screenCoords = graphRef.current.graph2ScreenCoords(midpoint.x, midpoint.y);
        contextMenuOverlayRef.current?.updateEdgePosition({
          x: screenCoords.x,
          y: screenCoords.y
        });
      }
    }

    // Also update edge peek card position if visible
    const peekEdge = contextMenuOverlayRef.current?.getPeekEdge();
    if (peekEdge && graphRef.current) {
      const midpoint = getEdgeMidpoint(peekEdge);
      if (midpoint) {
        const screenCoords = graphRef.current.graph2ScreenCoords(midpoint.x, midpoint.y);
        contextMenuOverlayRef.current?.updateEdgePeekPosition({
          x: screenCoords.x,
          y: screenCoords.y
        });
      }
    }
  }, []);

  const handleZoom = useCallback(() => {
    updateContextMenuPosition();
  }, [updateContextMenuPosition]);

  const handleEngineStop = useCallback(() => {
    updateContextMenuPosition();
  }, [updateContextMenuPosition]);

  // Update context menu position on each simulation tick to keep it locked to the node
  const handleEngineTick = useCallback(() => {
    updateContextMenuPosition();
  }, [updateContextMenuPosition]);

  const handleNodeExpand = useCallback((node: INode) => {
    // Set the expansion anchor to position new nodes near this node
    expansionAnchorRef.current = node;

    // Mock thinking text updates for testing
    const thinkingMessages = [
      `Analyzing "${node.name}"...`,
      "Identifying related concepts...",
      "Determining relationships and connections...",
      "Building concept hierarchy...",
      "Generating sub-concepts...",
    ];
    
    contextMenuOverlayRef.current?.updateThinkingText(thinkingMessages[0]);

    let messageIndex = 1;
    const thinkingInterval = setInterval(() => {
      if (messageIndex < thinkingMessages.length) {
        contextMenuOverlayRef.current?.updateThinkingText(thinkingMessages[messageIndex]);
        messageIndex++;
      } else {
        // Loop back to first message
        messageIndex = 0;
      }
    }, 500);

    const abortController = new AbortController();
    expandConcept(
      { node, signal: abortController.signal },
      {
        onSettled: () => {
          clearInterval(thinkingInterval);
          contextMenuOverlayRef.current?.clearThinkingText();
        },
      }
    );
  }, [expandConcept]);

  const handleNodeExplain = useCallback((node: INode) => {
    // Hide context menu when explain is clicked
    contextMenuOverlayRef.current?.hideContextMenu();
    // Trigger node conversation in chat panel
    onExplainNode?.({ id: node.id, name: node.name });
  }, [onExplainNode]);

  const handleNodePeek = useCallback((node: INode) => {
    // Reset peek content ref before starting new peek
    peekContentRef.current = '';

    // Get screen coordinates for the node
    if (graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(
        node.x as number,
        node.y as number
      );
      contextMenuOverlayRef.current?.showPeekCard(node, {
        x: screenCoords.x,
        y: screenCoords.y,
      });
    }

    // Start streaming the peek content
    const abortController = new AbortController();
    peekConcept(
      { node, signal: abortController.signal },
      {
        onSuccess: () => {
          contextMenuOverlayRef.current?.setPeekStreaming(false);
        },
        onError: () => {
          contextMenuOverlayRef.current?.setPeekStreaming(false);
        },
      }
    );
  }, [peekConcept]);

  const handleNodeDelete = useCallback((node: INode) => {
    console.log('Delete:', node.name);
  }, []);

  const handleEdgePeek = useCallback((edge: IEdge) => {
    const source = edge.source as INode;
    const target = edge.target as INode;

    // Reset edge peek content ref before starting new peek
    edgePeekContentRef.current = '';

    // Get screen coordinates for the edge midpoint
    const midpoint = getEdgeMidpoint(edge);
    if (midpoint && graphRef.current) {
      const screenCoords = graphRef.current.graph2ScreenCoords(midpoint.x, midpoint.y);
      contextMenuOverlayRef.current?.showEdgePeekCard(edge, {
        x: screenCoords.x,
        y: screenCoords.y,
      });
    }

    // Start streaming the edge peek content
    const abortController = new AbortController();
    peekEdge(
      {
        request: {
          source_concept: source.name,
          target_concept: target.name,
        },
        signal: abortController.signal,
      },
      {
        onSuccess: () => {
          contextMenuOverlayRef.current?.setEdgePeekStreaming(false);
        },
        onError: () => {
          contextMenuOverlayRef.current?.setEdgePeekStreaming(false);
        },
      }
    );
  }, [peekEdge]);

  const handleEdgeExplain = useCallback((edge: IEdge) => {
    const source = edge.source as INode;
    const target = edge.target as INode;
    console.log('Explain relationship:', source.name, '→', target.name);
  }, []);

  const handleEdgeDelete = useCallback((edge: IEdge) => {
    const source = edge.source as INode;
    const target = edge.target as INode;
    console.log('Delete edge:', source.name, '→', target.name);
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-background">
      {/* Debug Button - Hidden in minimap mode */}
      {!isMinimap && DEBUG_GRAPH && (
        <div className='absolute right-0 bottom-0 z-50'>
          <Button onClick={() => {
            console.log(nodes);
            console.log(edges);
            console.log(isFetchingSubGraphs);
            console.log(subGraphs);
          }}>Debug</Button>
        </div>
      )}

      {/* Title Card - Hidden in minimap mode */}
      {!isMinimap && <ConceptGraphTitleCard title={title} domains={domains} />}

      {/* Placeholder Content */}
      {isPending ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className={isMinimap ? "size-4 animate-spin" : "size-8 animate-spin"} />
            {!isMinimap && <p className="text-sm">Mapping the territory...</p>}
          </div>
        </div>
      ) : (
        dimensions.width > 0 && dimensions.height > 0 && (
          <MemoizedForceGraph2D
            ref={graphRef}
            minZoom={isMinimap ? 0.1 : 0.15}
            maxZoom={isMinimap ? 1.5 : 5}
            graphData={graphData}
            width={dimensions.width}
            height={dimensions.height}
            nodeCanvasObject={nodeCanvasObjectWithScaleCapture}
            linkCanvasObject={linkCanvasObjectWithSelection}
            nodeLabel={isMinimap ? undefined : nodeLabel}
            onNodeClick={isMinimap ? handleMinimapNodeClick : handleNodeClick}
            onNodeHover={isMinimap ? undefined : handleNodeHover}
            onLinkClick={isMinimap ? undefined : handleLinkClick}
            onLinkHover={isMinimap ? undefined : handleLinkHover}
            onBackgroundClick={isMinimap ? handleMinimapBackgroundClick : handleBackgroundClick}
            onZoom={isMinimap ? undefined : handleZoom}
            onEngineStop={isMinimap ? undefined : handleEngineStop}
            onEngineTick={isMinimap ? undefined : handleEngineTick}
            enableNodeDrag={!isMinimap}
            enablePanInteraction={true}
            enableZoomInteraction={true}
            autoPauseRedraw={false}
            d3VelocityDecay={0.44}
            nodeRelSize={10}
            linkHoverPrecision={isMinimap ? 0 : 20}
          />
        )
      )}

      {/* Context Menu Overlay - Hidden in minimap mode */}
      {!isMinimap && (
        <GraphContextMenuOverlay
          ref={contextMenuOverlayRef}
          onExpand={handleNodeExpand}
          onExplain={handleNodeExplain}
          onPeek={handleNodePeek}
          onDelete={handleNodeDelete}
          isExpanding={isExpandingConcept}
          onEdgePeek={handleEdgePeek}
          onEdgeExplain={handleEdgeExplain}
          onEdgeDelete={handleEdgeDelete}
        />
      )}

      {/* Legend Overlay - Hidden in minimap mode */}
      {!isMinimap && <GraphLegendOverlay theme={theme} />}

      {/* Control Buttons - Shows in normal mode when chat is visible */}
      {!isMinimap && !isChatCollapsed && (onToggleMinimap || onCollapseChat) && (
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1">
          {onToggleMinimap && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMinimap}
              title="Switch to minimap view"
            >
              <Minimize2 className="size-4" />
            </Button>
          )}
          {onCollapseChat && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCollapseChat}
              title="Collapse chat panel"
            >
              <ArrowRightToLine className="size-4" />
            </Button>
          )}
        </div>
      )}

      {/* Expand Chat Button - Shows when chat is collapsed (not in minimap mode) */}
      {!isMinimap && isChatCollapsed && onExpandChat && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 z-10"
          onClick={onExpandChat}
          title="Open chat panel"
        >
          <MessageSquare className="size-4" />
        </Button>
      )}
    </div>
  )
}
