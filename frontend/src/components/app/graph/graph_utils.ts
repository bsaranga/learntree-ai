// @ts-expect-error This is a javascript library without a typescript definition file
import hashes from 'jshashes'

const graph_font_size = 13;
const graph_node_label_padding = 6;

const sha256 = new hashes.SHA256;

export const STATIC_ROOT_ID = sha256.hex('static_root');

export type NodeType = 'static_root' | 'root' | 'leaf' | 'shared' | 'hub' | 'sink';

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

const NODE_COLORS: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#6366f1',      // indigo
  leaf: '#22c55e',      // green
  shared: '#f59e0b',    // amber
  hub: '#ef4444',       // red
  sink: '#8b5cf6',      // violet
};

const NODE_HOVER_COLORS: Record<NodeType, string> = {
  static_root: 'transparent',
  root: '#818cf8',      // indigo-400 (lighter)
  leaf: '#4ade80',      // green-400 (lighter)
  shared: '#fbbf24',    // amber-400 (lighter)
  hub: '#f87171',       // red-400 (lighter)
  sink: '#a78bfa',      // violet-400 (lighter)
};

const DEFAULT_RADIUS = 5;

export function createStaticRoot(): INode {
  return {
    id: STATIC_ROOT_ID,
    name: '',
    data: {
      name: '',
      incoming: 0,
      outgoing: 0,
      type: 'static_root' as NodeType,
      timestamp: new Date().toISOString()
    }
  }
}

export function createEdge(sourceId: string, targetId: string): IEdge {
  return {
    id: sha256.hex(`${sourceId}_${targetId}`),
    source: sourceId,
    target: targetId,
    data: {}
  }
}

// flagged for removal
export function createNode(name: string, type: NodeType): INode {
  return {
    id: sha256.hex(name.replace(/\s+/g, '_').toLowerCase()),
    name: name,
    data: {
      name: name,
      incoming: 0,
      outgoing: 0,
      type: type,
      timestamp: new Date().toISOString()
    }
  }
}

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
  selectedNodeId: string | null = null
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
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 * dimFactor})`;
    ctx.lineWidth = 1 / globalScale;
    ctx.moveTo(sourceX, sourceY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }

  // Default link rendering for other edges
  ctx.beginPath();
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * dimFactor})`;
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
  hasSelection: boolean = false
) {
  if (node.data.type === 'static_root') return;

  const nodeType = node.data.type;
  const radius = getNodeRadius(node, globalScale);
  const color = isHovered ? NODE_HOVER_COLORS[nodeType] : NODE_COLORS[nodeType];

  // Dim non-selected nodes when any node is selected
  const isDimmed = hasSelection && !isSelected;
  const dimFactor = isDimmed ? 0.35 : 1;

  // Draw selection ring if selected
  if (isSelected) {
    const ringGap = 3 / globalScale;
    const ringWidth = 2 / globalScale;
    ctx.beginPath();
    ctx.arc(node.x as number, node.y as number, radius + ringGap, 0, 2 * Math.PI, false);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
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
  const fontSize = graph_font_size / globalScale;
  const padding = graph_node_label_padding / globalScale;
  ctx.font = `${fontSize}px Sans-Serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const textOpacity = getTextOpacity(globalScale) * dimFactor;
  ctx.fillStyle = `rgba(255, 255, 255, ${textOpacity})`;

  const textY = (node.y as number) + radius + padding;
  ctx.fillText(node.name, node.x as number, textY);
}
