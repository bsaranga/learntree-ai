import { forwardRef, useImperativeHandle, useState, useCallback } from 'react'
import { NodeContextMenu } from './node-context-menu'
import { EdgeContextMenu } from './edge-context-menu'
import { NodePeekCard } from './node-peek-card'
import { EdgePeekCard } from './edge-peek-card'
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
  // Thinking text methods (for expansion)
  updateThinkingText: (text: string) => void
  clearThinkingText: () => void
  // Edge-related methods
  showEdgeContextMenu: (edge: IEdge, position: ContextMenuPosition) => void
  hideEdgeContextMenu: () => void
  getSelectedEdge: () => IEdge | null
  updateEdgePosition: (position: ContextMenuPosition) => void
  // Edge peek card methods
  showEdgePeekCard: (edge: IEdge, position: ContextMenuPosition) => void
  hideEdgePeekCard: () => void
  updateEdgePeekContent: (content: string) => void
  updateEdgePeekPosition: (position: ContextMenuPosition) => void
  setEdgePeekStreaming: (isStreaming: boolean) => void
  getPeekEdge: () => IEdge | null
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

  // Node peek card state
  const [peekNode, setPeekNode] = useState<INode | null>(null)
  const [peekPosition, setPeekPosition] = useState<ContextMenuPosition | null>(null)
  const [peekContent, setPeekContent] = useState('')
  const [isPeekStreaming, setIsPeekStreaming] = useState(false)

  // Edge peek card state
  const [peekEdge, setPeekEdge] = useState<IEdge | null>(null)
  const [edgePeekPosition, setEdgePeekPosition] = useState<ContextMenuPosition | null>(null)
  const [edgePeekContent, setEdgePeekContent] = useState('')
  const [isEdgePeekStreaming, setIsEdgePeekStreaming] = useState(false)

  // Thinking text state (for expansion)
  const [thinkingText, setThinkingText] = useState('')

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

  // Thinking text methods
  const updateThinkingText = useCallback((text: string) => {
    setThinkingText(text)
  }, [])

  const clearThinkingText = useCallback(() => {
    setThinkingText('')
  }, [])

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

  // Edge peek card methods
  const showEdgePeekCard = useCallback((edge: IEdge, pos: ContextMenuPosition) => {
    setPeekEdge(edge)
    setEdgePeekPosition(pos)
    setEdgePeekContent('')
    setIsEdgePeekStreaming(true)
  }, [])

  const hideEdgePeekCard = useCallback(() => {
    setPeekEdge(null)
    setEdgePeekPosition(null)
    setEdgePeekContent('')
    setIsEdgePeekStreaming(false)
  }, [])

  const updateEdgePeekContent = useCallback((content: string) => {
    setEdgePeekContent(content)
  }, [])

  const updateEdgePeekPosition = useCallback((pos: ContextMenuPosition) => {
    setEdgePeekPosition(pos)
  }, [])

  const setEdgePeekStreaming = useCallback((isStreaming: boolean) => {
    setIsEdgePeekStreaming(isStreaming)
  }, [])

  const getPeekEdge = useCallback(() => peekEdge, [peekEdge])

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
    updateThinkingText,
    clearThinkingText,
    showEdgeContextMenu,
    hideEdgeContextMenu,
    getSelectedEdge,
    updateEdgePosition,
    showEdgePeekCard,
    hideEdgePeekCard,
    updateEdgePeekContent,
    updateEdgePeekPosition,
    setEdgePeekStreaming,
    getPeekEdge,
  }), [showContextMenu, hideContextMenu, getSelectedNode, updatePosition, showPeekCard, hidePeekCard, updatePeekContent, updatePeekPosition, setPeekStreaming, getPeekNode, updateThinkingText, clearThinkingText, showEdgeContextMenu, hideEdgeContextMenu, getSelectedEdge, updateEdgePosition, showEdgePeekCard, hideEdgePeekCard, updateEdgePeekContent, updateEdgePeekPosition, setEdgePeekStreaming, getPeekEdge])

  return (
    <>
      {/* Node Context Menu */}
      {selectedNode && position && (
        <NodeContextMenu
          node={selectedNode}
          position={position}
          onExpand={onExpand}
          isExpanding={isExpanding}
          thinkingText={thinkingText}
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

      {/* Node Peek Card */}
      {peekNode && peekPosition && (
        <NodePeekCard
          node={peekNode}
          position={peekPosition}
          content={peekContent}
          isStreaming={isPeekStreaming}
          onClose={hidePeekCard}
        />
      )}

      {/* Edge Peek Card */}
      {peekEdge && edgePeekPosition && (
        <EdgePeekCard
          edge={peekEdge}
          position={edgePeekPosition}
          content={edgePeekContent}
          isStreaming={isEdgePeekStreaming}
          onClose={hideEdgePeekCard}
        />
      )}
    </>
  )
})
