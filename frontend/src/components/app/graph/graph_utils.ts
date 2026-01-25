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
    type: NodeType | string,  // Allow string for API compatibility
    timestamp: string,
    [key: string]: unknown
  },
  [others: string]: unknown
}

export interface IEdge {
  id: string,
  source: string | INode,
  target: string | INode,
  data?: unknown,  // Optional for API compatibility
  [others: string]: unknown
}

// Dark mode colors - Tokyo Night inspired palette
// Modern, neon-subtle tones optimized for dark backgrounds
const NODE_COLORS_DARK: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#7aa2f7',      // electric blue - primary/origin
  leaf: '#9ece6a',      // vibrant green - terminal nodes
  shared: '#e0af68',    // warm orange - interconnected
  hub: '#f7768e',       // soft pink-red - central importance
  sink: '#bb9af7',      // soft purple - destination
};

const NODE_HOVER_COLORS_DARK: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#a9c6fa',      // lighter electric blue
  leaf: '#b9de8e',      // lighter green
  shared: '#ecc78e',    // lighter orange
  hub: '#f9a0ad',       // lighter pink
  sink: '#d0b8fa',      // lighter purple
};

// Light mode colors - Tokyo Day inspired palette
// Deeper, richer tones for good contrast on light backgrounds
const NODE_COLORS_LIGHT: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#2e7de9',      // vivid blue - primary/origin
  leaf: '#587539',      // forest green - terminal nodes
  shared: '#8c6c3e',    // warm brown - interconnected
  hub: '#f52a65',       // vibrant magenta - central importance
  sink: '#9854f1',      // rich purple - destination
};

const NODE_HOVER_COLORS_LIGHT: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#4a91f0',      // lighter blue
  leaf: '#6b8a4a',      // lighter green
  shared: '#a38352',    // lighter brown
  hub: '#f7547f',       // lighter magenta
  sink: '#ad72f5',      // lighter purple
};

// Theme-aware color getters
function getNodeColors(theme: ThemeMode): Record<NodeType, string> {
  return theme === 'dark' ? NODE_COLORS_DARK : NODE_COLORS_LIGHT;
}

function getNodeHoverColors(theme: ThemeMode): Record<NodeType, string> {
  return theme === 'dark' ? NODE_HOVER_COLORS_DARK : NODE_HOVER_COLORS_LIGHT;
}

const DEFAULT_RADIUS = 5;

// Curvature scaling factor - controls how much node name length affects curvature
const CURVATURE_SCALE = 0.00015;
// Minimum curvature for all links (0 = straight, 1 = maximum arc)
const MIN_CURVATURE = 0.05;
// Maximum curvature cap
const MAX_CURVATURE = 0.4;

/**
 * Draws a quadratic Bézier curve between two points.
 * The control point is placed perpendicular to the line's midpoint,
 * creating a smooth arc whose height is determined by the curvature parameter.
 *
 * @param ctx - Canvas 2D rendering context
 * @param x1 - Starting x coordinate
 * @param y1 - Starting y coordinate
 * @param x2 - Ending x coordinate
 * @param y2 - Ending y coordinate
 * @param curvature - Arc intensity (0 = straight line, 1 = semicircle)
 */
function drawCurvedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curvature: number
): void {
  // Clamp curvature to valid range
  const clampedCurvature = Math.max(0, Math.min(1, curvature));

  // For very small curvature, draw a straight line for performance
  if (clampedCurvature < 0.01) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    return;
  }

  // Calculate midpoint
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  // Calculate perpendicular direction (normalized)
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);

  // Avoid division by zero for coincident points
  if (length === 0) return;

  const nx = -dy / length;
  const ny = dx / length;

  // Control point offset: curvature * half the line length
  const offset = clampedCurvature * (length / 2);

  // Control point for quadratic Bézier
  const cx = mx + offset * nx;
  const cy = my + offset * ny;

  // Draw the curve
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
}

/**
 * Calculates link curvature based on connected node name lengths.
 * Longer names result in more curvature to prevent text overlap.
 *
 * @param source - Source node
 * @param target - Target node
 * @returns Curvature value between MIN_CURVATURE and MAX_CURVATURE
 */
function calculateLinkCurvature(source: INode, target: INode): number {
  const sourceNameLength = source.name?.length ?? 0;
  const targetNameLength = target.name?.length ?? 0;
  const avgLength = (sourceNameLength + targetNameLength) / 2;

  // Quadratic scaling - longer names have disproportionately more curvature
  const rawCurvature = CURVATURE_SCALE * avgLength * avgLength;

  // Clamp to configured range
  return Math.max(MIN_CURVATURE, Math.min(MAX_CURVATURE, rawCurvature));
}

export function getNodeRadius(node: INode, globalScale: number): number {
  if (node.data.type === 'static_root') return 0;

  const { incoming, outgoing } = node.data;
  const avgConnections = (Math.pow(outgoing, 2) + Math.pow(incoming, 2)) / 2;
  return (DEFAULT_RADIUS + 10 * Math.log10(avgConnections + 1)) / Math.sqrt(globalScale);
}

// Opacity multipliers for different node types during zoom out
// Higher values mean text fades faster when zooming out
const TEXT_OPACITY_MULTIPLIER: Record<NodeType, number> = {
  static_root: 1,
  root: 0.5,       // Root text stays visible longest
  hub: 0.7,        // Hub text fades moderately
  shared: 0.8,     // Shared nodes fade a bit faster
  sink: 0.9,       // Sink nodes fade faster
  leaf: 1.5,       // Leaf text fades fastest
};

export function getTextOpacity(globalScale: number, nodeType?: NodeType | string): number {
  const baseOpacity = 1 - (1 / Math.pow(globalScale, 3));

  if (!nodeType) return baseOpacity;

  const multiplier = TEXT_OPACITY_MULTIPLIER[nodeType as NodeType];
  // Apply multiplier to fade rate: higher multiplier = faster fade
  // We use the multiplier to adjust how quickly opacity drops as scale decreases
  const adjustedOpacity = 1 - Math.pow(1 - baseOpacity, 1 / multiplier);

  return Math.max(0, Math.min(1, adjustedOpacity));
}

/**
 * Calculates the midpoint of a curved edge for positioning UI elements.
 * Uses the same Bézier curve logic as drawCurvedLine to find the point at t=0.5
 *
 * @param edge - The edge to calculate midpoint for
 * @returns The midpoint coordinates in graph space, or null if edge data is invalid
 */
export function getEdgeMidpoint(edge: IEdge): { x: number; y: number } | null {
  const source = edge.source as INode;
  const target = edge.target as INode;

  const sourceX = source?.x as number | undefined;
  const sourceY = source?.y as number | undefined;
  const targetX = target?.x as number | undefined;
  const targetY = target?.y as number | undefined;

  if (!source || !target || sourceX == null || sourceY == null || targetX == null || targetY == null) {
    return null;
  }

  // For static_root edges, return simple midpoint (straight line)
  if (source.data?.type === 'static_root' || target.data?.type === 'static_root') {
    return {
      x: (sourceX + targetX) / 2,
      y: (sourceY + targetY) / 2
    };
  }

  // Calculate curvature using same logic as rendering
  const curvature = calculateLinkCurvature(source, target);
  const clampedCurvature = Math.max(0, Math.min(1, curvature));

  // For very small curvature, return simple midpoint
  if (clampedCurvature < 0.01) {
    return {
      x: (sourceX + targetX) / 2,
      y: (sourceY + targetY) / 2
    };
  }

  // Calculate the control point (same as drawCurvedLine)
  const mx = (sourceX + targetX) / 2;
  const my = (sourceY + targetY) / 2;
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const length = Math.hypot(dx, dy);

  if (length === 0) {
    return { x: sourceX, y: sourceY };
  }

  const nx = -dy / length;
  const ny = dx / length;
  const offset = clampedCurvature * (length / 2);
  const cx = mx + offset * nx;
  const cy = my + offset * ny;

  // Quadratic Bézier at t=0.5: B(0.5) = 0.25*P0 + 0.5*C + 0.25*P1
  const t = 0.5;
  const mt = 1 - t;
  const pointX = mt * mt * sourceX + 2 * mt * t * cx + t * t * targetX;
  const pointY = mt * mt * sourceY + 2 * mt * t * cy + t * t * targetY;

  return { x: pointX, y: pointY };
}

export function linkCanvasCustomizer(
  link: IEdge,
  ctx: CanvasRenderingContext2D,
  globalScale: number,
  selectedNodeId: string | null = null,
  selectedEdgeId: string | null = null,
  hoveredEdgeId: string | null = null,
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

  // Determine if this edge is selected or hovered
  const isSelected = selectedEdgeId !== null && link.id === selectedEdgeId;
  const isHovered = hoveredEdgeId !== null && link.id === hoveredEdgeId;

  // Determine if this link is connected to the selected node
  const isConnectedToSelected = selectedNodeId !== null &&
    (source.id === selectedNodeId || target.id === selectedNodeId);

  // Dim links when a node is selected and this link is not connected to it
  // Also dim when an edge is selected and this is not that edge
  const isDimmedByNode = selectedNodeId !== null && !isConnectedToSelected;
  const isDimmedByEdge = selectedEdgeId !== null && !isSelected;
  const isDimmed = isDimmedByNode || isDimmedByEdge;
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

  // Calculate curvature based on node name lengths
  const curvature = calculateLinkCurvature(source, target);

  // Draw selection highlight for selected edge
  if (isSelected) {
    ctx.beginPath();
    const highlightColor = theme === 'dark'
      ? 'rgba(255, 255, 255, 0.6)'
      : 'rgba(0, 0, 0, 0.5)';
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 4 / globalScale;
    drawCurvedLine(ctx, sourceX, sourceY, targetX, targetY, curvature);
    ctx.stroke();
  }

  // Draw hover highlight for hovered edge (less prominent than selection)
  if (isHovered && !isSelected) {
    ctx.beginPath();
    const hoverColor = theme === 'dark'
      ? 'rgba(255, 255, 255, 0.4)'
      : 'rgba(0, 0, 0, 0.35)';
    ctx.strokeStyle = hoverColor;
    ctx.lineWidth = 3 / globalScale;
    drawCurvedLine(ctx, sourceX, sourceY, targetX, targetY, curvature);
    ctx.stroke();
  }

  // Default link rendering for other edges with curved lines
  ctx.beginPath();
  const baseOpacity = theme === 'dark' ? 0.3 : 0.25;
  const edgeColor = theme === 'dark'
    ? `rgba(255, 255, 255, ${baseOpacity * dimFactor})`
    : `rgba(0, 0, 0, ${baseOpacity * dimFactor})`;
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 1.8 / globalScale;
  drawCurvedLine(ctx, sourceX, sourceY, targetX, targetY, curvature);
  ctx.stroke();
}

export function nodeCanvasCustomizer(
  node: INode,
  ctx: CanvasRenderingContext2D,
  globalScale: number,
  isSelected: boolean = false,
  isHovered: boolean = false,
  hasSelection: boolean = false,
  theme: ThemeMode = 'dark',
  isMiniMap: boolean = false
) {
  if (node.data.type === 'static_root') return;

  const nodeType = node.data.type as NodeType;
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
      fontSize = isMiniMap ? (graph_font_size - 1) / globalScale : (graph_font_size + 4) / globalScale;  // Larger
      fontWeight = isMiniMap ? 'normal' : 'bold';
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

  const textOpacity = getTextOpacity(globalScale, nodeType as NodeType) * dimFactor;
  ctx.fillStyle = theme === 'dark'
    ? `rgba(255, 255, 255, ${textOpacity})`
    : `rgba(0, 0, 0, ${textOpacity})`;

  const textY = (node.y as number) + radius + padding;
  ctx.fillText(node.name, node.x as number, textY);
}
