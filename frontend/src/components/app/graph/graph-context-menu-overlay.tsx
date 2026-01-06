import { forwardRef, useImperativeHandle, useState, useCallback } from 'react'
import { NodeContextMenu } from './node-context-menu'
import { EdgeContextMenu } from './edge-context-menu'
import { NodePeekCard } from './node-peek-card'
import type { INode, IEdge } from './graph_utils'

interface ContextMenuPosition {
  x: number
  y: number
}

export interface GraphContextMenuOverlayHandle {
  showContextMenu: (node: INode, position: ContextMenuPosition) => void
  hideContextMenu: () => void
  getSelectedNode: () => INode | null
  updatePosition: (position: ContextMenuPosition) => void
  showPeekCard: (node: INode, position: ContextMenuPosition) => void
  hidePeekCard: () => void
  updatePeekContent: (content: string) => void
  updatePeekPosition: (position: ContextMenuPosition) => void
  setPeekStreaming: (isStreaming: boolean) => void
  getPeekNode: () => INode | null
  // Edge-related methods
  showEdgeContextMenu: (edge: IEdge, position: ContextMenuPosition) => void
  hideEdgeContextMenu: () => void
  getSelectedEdge: () => IEdge | null
  updateEdgePosition: (position: ContextMenuPosition) => void
}

interface GraphContextMenuOverlayProps {
  onExpand: (node: INode) => void
  onExplain: (node: INode) => void
  onPeek: (node: INode) => void
  onDelete: (node: INode) => void
  isExpanding: boolean
  // Edge-related callbacks
  onEdgePeek?: (edge: IEdge) => void
  onEdgeExplain?: (edge: IEdge) => void
  onEdgeDelete?: (edge: IEdge) => void
}

export const GraphContextMenuOverlay = forwardRef<
  GraphContextMenuOverlayHandle,
  GraphContextMenuOverlayProps
>(function GraphContextMenuOverlay(
  { onExpand, onExplain, onPeek, onDelete, isExpanding, onEdgePeek, onEdgeExplain, onEdgeDelete },
  ref
) {
  // Node context menu state
  const [selectedNode, setSelectedNode] = useState<INode | null>(null)
  const [position, setPosition] = useState<ContextMenuPosition | null>(null)

  // Edge context menu state
  const [selectedEdge, setSelectedEdge] = useState<IEdge | null>(null)
  const [edgePosition, setEdgePosition] = useState<ContextMenuPosition | null>(null)

  // Peek card state
  const [peekNode, setPeekNode] = useState<INode | null>(null)
  const [peekPosition, setPeekPosition] = useState<ContextMenuPosition | null>(null)
  const [peekContent, setPeekContent] = useState('')
  const [isPeekStreaming, setIsPeekStreaming] = useState(false)

  const showContextMenu = useCallback((node: INode, pos: ContextMenuPosition) => {
    setSelectedNode(node)
    setPosition(pos)
    // Hide edge context menu when showing node context menu
    setSelectedEdge(null)
    setEdgePosition(null)
  }, [])

  const hideContextMenu = useCallback(() => {
    setSelectedNode(null)
    setPosition(null)
  }, [])

  const getSelectedNode = useCallback(() => selectedNode, [selectedNode])

  const updatePosition = useCallback((pos: ContextMenuPosition) => {
    setPosition(pos)
    // Also update peek card position if it's visible for the same node
    if (peekNode && selectedNode && peekNode.id === selectedNode.id) {
      setPeekPosition(pos)
    }
  }, [peekNode, selectedNode])

  const showPeekCard = useCallback((node: INode, pos: ContextMenuPosition) => {
    setPeekNode(node)
    setPeekPosition(pos)
    setPeekContent('')
    setIsPeekStreaming(true)
  }, [])

  const hidePeekCard = useCallback(() => {
    setPeekNode(null)
    setPeekPosition(null)
    setPeekContent('')
    setIsPeekStreaming(false)
  }, [])

  const updatePeekContent = useCallback((content: string) => {
    setPeekContent(content)
  }, [])

  const updatePeekPosition = useCallback((pos: ContextMenuPosition) => {
    setPeekPosition(pos)
  }, [])

  const setPeekStreaming = useCallback((isStreaming: boolean) => {
    setIsPeekStreaming(isStreaming)
  }, [])

  const getPeekNode = useCallback(() => peekNode, [peekNode])

  // Edge context menu methods
  const showEdgeContextMenu = useCallback((edge: IEdge, pos: ContextMenuPosition) => {
    setSelectedEdge(edge)
    setEdgePosition(pos)
    // Hide node context menu when showing edge context menu
    setSelectedNode(null)
    setPosition(null)
  }, [])

  const hideEdgeContextMenu = useCallback(() => {
    setSelectedEdge(null)
    setEdgePosition(null)
  }, [])

  const getSelectedEdge = useCallback(() => selectedEdge, [selectedEdge])

  const updateEdgePosition = useCallback((pos: ContextMenuPosition) => {
    setEdgePosition(pos)
  }, [])

  useImperativeHandle(ref, () => ({
    showContextMenu,
    hideContextMenu,
    getSelectedNode,
    updatePosition,
    showPeekCard,
    hidePeekCard,
    updatePeekContent,
    updatePeekPosition,
    setPeekStreaming,
    getPeekNode,
    showEdgeContextMenu,
    hideEdgeContextMenu,
    getSelectedEdge,
    updateEdgePosition,
  }), [showContextMenu, hideContextMenu, getSelectedNode, updatePosition, showPeekCard, hidePeekCard, updatePeekContent, updatePeekPosition, setPeekStreaming, getPeekNode, showEdgeContextMenu, hideEdgeContextMenu, getSelectedEdge, updateEdgePosition])

  return (
    <>
      {/* Node Context Menu */}
      {selectedNode && position && (
        <NodeContextMenu
          node={selectedNode}
          position={position}
          onExpand={onExpand}
          isExpanding={isExpanding}
          onExplain={onExplain}
          onPeek={onPeek}
          onDelete={onDelete}
        />
      )}

      {/* Edge Context Menu */}
      {selectedEdge && edgePosition && (
        <EdgeContextMenu
          edge={selectedEdge}
          position={edgePosition}
          onPeek={onEdgePeek}
          onExplain={onEdgeExplain}
          onDelete={onEdgeDelete}
        />
      )}

      {/* Peek Card */}
      {peekNode && peekPosition && (
        <NodePeekCard
          node={peekNode}
          position={peekPosition}
          content={peekContent}
          isStreaming={isPeekStreaming}
          onClose={hidePeekCard}
        />
      )}
    </>
  )
})
