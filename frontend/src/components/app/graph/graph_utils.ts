const graph_font_size = 13;
const graph_node_label_padding = 6;

export type NodeType = 'static_root' | 'root' | 'leaf' | 'shared' | 'hub' | 'sink';
export type ThemeMode = 'dark' | 'light';

/**
 * Operation type for subgraph commands
 */
export enum SubGraphCommand {
  ADD = 'add',
  UPDATE = 'update',
  DELETE = 'delete',
}

/**
 * A chunk representing a node and optional edge in the graph
 */
export interface SubGraphChunk {
  node: INode,
  edge?: IEdge
}

/**
 * Wrapper for SubGraphChunk with command type for client/database operations
 */
export interface SubGraphChunkCommand {
  command: SubGraphCommand,
  chunk: SubGraphChunk
}

/** @deprecated Use SubGraphChunk instead */
export interface IGraphChunk {
  node: INode,
  edge?: IEdge
}

export interface ISubGraph {
  nodes: INode[],
  edges: IEdge[]
}

export interface INode {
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

export interface IEdge {
  id: string,
  source: string | INode,
  target: string | INode,
  data: unknown,
  [others: string]: unknown
}

// Dark mode colors (original - good contrast on dark backgrounds)
const NODE_COLORS_DARK: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#818cf8',      // indigo-400
  leaf: '#4ade80',      // green-400
  shared: '#fbbf24',    // amber-400
  hub: '#f87171',       // red-400
  sink: '#a78bfa',      // violet-400
};

const NODE_HOVER_COLORS_DARK: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#a5b4fc',      // indigo-300 (lighter)
  leaf: '#86efac',      // green-300 (lighter)
  shared: '#fcd34d',    // amber-300 (lighter)
  hub: '#fca5a5',       // red-300 (lighter)
  sink: '#c4b5fd',      // violet-300 (lighter)
};

// Light mode colors (darker variants for good contrast on light backgrounds)
const NODE_COLORS_LIGHT: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#4f46e5',      // indigo-600
  leaf: '#16a34a',      // green-600
  shared: '#d97706',    // amber-600
  hub: '#dc2626',       // red-600
  sink: '#7c3aed',      // violet-600
};

const NODE_HOVER_COLORS_LIGHT: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#6366f1',      // indigo-500
  leaf: '#22c55e',      // green-500
  shared: '#f59e0b',    // amber-500
  hub: '#ef4444',       // red-500
  sink: '#8b5cf6',      // violet-500
};

// Theme-aware color getters
function getNodeColors(theme: ThemeMode): Record<NodeType, string> {
  return theme === 'dark' ? NODE_COLORS_DARK : NODE_COLORS_LIGHT;
}

function getNodeHoverColors(theme: ThemeMode): Record<NodeType, string> {
  return theme === 'dark' ? NODE_HOVER_COLORS_DARK : NODE_HOVER_COLORS_LIGHT;
}

const DEFAULT_RADIUS = 5;

export function getNodeRadius(node: INode, globalScale: number): number {
  if (node.data.type === 'static_root') return 0;

  const { incoming, outgoing } = node.data;
  const avgConnections = (Math.pow(outgoing, 2) + Math.pow(incoming, 2)) / 2;
  return (DEFAULT_RADIUS + 10 * Math.log10(avgConnections + 1)) / Math.sqrt(globalScale);
}

export function getTextOpacity(globalScale: number): number {
  return 1 - (1 / Math.pow(globalScale, 3));
}

export function linkCanvasCustomizer(
  link: IEdge,
  ctx: CanvasRenderingContext2D,
  globalScale: number,
  selectedNodeId: string | null = null,
  theme: ThemeMode = 'dark'
) {
  const source = link.source as INode;
  const target = link.target as INode;

  const sourceX = source?.x as number | undefined;
  const sourceY = source?.y as number | undefined;
  const targetX = target?.x as number | undefined;
  const targetY = target?.y as number | undefined;

  if (!source || !target || sourceX == null || sourceY == null || targetX == null || targetY == null) {
    return;
  }

  // Determine if this link is connected to the selected node
  const isConnectedToSelected = selectedNodeId !== null &&
    (source.id === selectedNodeId || target.id === selectedNodeId);

  // Dim links when a node is selected and this link is not connected to it
  const isDimmed = selectedNodeId !== null && !isConnectedToSelected;
  const dimFactor = isDimmed ? 0.25 : 1;

  // Draw faint dashed lines for edges connected to static root
  if (source.data?.type === 'static_root' || target.data?.type === 'static_root') {
    ctx.beginPath();
    ctx.setLineDash([5 / globalScale, 5 / globalScale]);
    // Apply dimFactor to dashed edge opacity
    const baseOpacity = theme === 'dark' ? 0.15 : 0.1;
    const dashedColor = theme === 'dark'
      ? `rgba(255, 255, 255, ${baseOpacity * dimFactor})`
      : `rgba(0, 0, 0, ${baseOpacity * dimFactor})`;
    ctx.strokeStyle = dashedColor;
    ctx.lineWidth = 1 / globalScale;
    ctx.moveTo(sourceX, sourceY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }

  // Default link rendering for other edges
  ctx.beginPath();
  const baseOpacity = theme === 'dark' ? 0.3 : 0.25;
  const edgeColor = theme === 'dark'
    ? `rgba(255, 255, 255, ${baseOpacity * dimFactor})`
    : `rgba(0, 0, 0, ${baseOpacity * dimFactor})`;
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 1 / globalScale;
  ctx.moveTo(sourceX, sourceY);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();
}

export function nodeCanvasCustomizer(
  node: INode,
  ctx: CanvasRenderingContext2D,
  globalScale: number,
  isSelected: boolean = false,
  isHovered: boolean = false,
  hasSelection: boolean = false,
  theme: ThemeMode = 'dark'
) {
  if (node.data.type === 'static_root') return;

  const nodeType = node.data.type;
  const radius = getNodeRadius(node, globalScale);
  const nodeColors = getNodeColors(theme);
  const nodeHoverColors = getNodeHoverColors(theme);
  const color = isHovered ? nodeHoverColors[nodeType] : nodeColors[nodeType];

  // Dim non-selected nodes when any node is selected
  const isDimmed = hasSelection && !isSelected;
  const dimFactor = isDimmed ? 0.35 : 1;

  // Draw selection ring if selected
  if (isSelected) {
    const ringGap = 3 / globalScale;
    const ringWidth = 2 / globalScale;
    ctx.beginPath();
    ctx.arc(node.x as number, node.y as number, radius + ringGap, 0, 2 * Math.PI, false);
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = ringWidth;
    ctx.stroke();
  }

  // Draw circle with dimming applied
  ctx.beginPath();
  ctx.arc(node.x as number, node.y as number, radius, 0, 2 * Math.PI, false);
  ctx.globalAlpha = dimFactor;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Draw label with dimming applied
  // Vary font size and weight based on node type
  let fontSize: number;
  let fontWeight: string;

  switch (nodeType) {
    case 'root':
      fontSize = (graph_font_size + 4) / globalScale;  // Larger
      fontWeight = 'bold';
      break;
    case 'hub':
      fontSize = (graph_font_size + 1) / globalScale;  // Slightly smaller than root
      fontWeight = 'normal';
      break;
    case 'leaf':
    default:
      fontSize = (graph_font_size - 2) / globalScale;  // Smallest
      fontWeight = 'normal';
      break;
  }

  const padding = graph_node_label_padding / globalScale;
  ctx.font = `${fontWeight} ${fontSize}px Sans-Serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const textOpacity = getTextOpacity(globalScale) * dimFactor;
  ctx.fillStyle = theme === 'dark'
    ? `rgba(255, 255, 255, ${textOpacity})`
    : `rgba(0, 0, 0, ${textOpacity})`;

  const textY = (node.y as number) + radius + padding;
  ctx.fillText(node.name, node.x as number, textY);
}
