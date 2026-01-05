import { forwardRef, useImperativeHandle, useState, useCallback } from 'react'
import { NodeContextMenu } from './node-context-menu'
import { NodePeekCard } from './node-peek-card'
import type { INode } from './graph_utils'

interface NodeContextMenuPosition {
  x: number
  y: number
}

export interface GraphContextMenuOverlayHandle {
  showContextMenu: (node: INode, position: NodeContextMenuPosition) => void
  hideContextMenu: () => void
  getSelectedNode: () => INode | null
  updatePosition: (position: NodeContextMenuPosition) => void
  showPeekCard: (node: INode, position: NodeContextMenuPosition) => void
  hidePeekCard: () => void
  updatePeekContent: (content: string) => void
  updatePeekPosition: (position: NodeContextMenuPosition) => void
  setPeekStreaming: (isStreaming: boolean) => void
  getPeekNode: () => INode | null
}

interface GraphContextMenuOverlayProps {
  onExpand: (node: INode) => void
  onExplain: (node: INode) => void
  onPeek: (node: INode) => void
  onDelete: (node: INode) => void
  isExpanding: boolean
}

export const GraphContextMenuOverlay = forwardRef<
  GraphContextMenuOverlayHandle,
  GraphContextMenuOverlayProps
>(function GraphContextMenuOverlay(
  { onExpand, onExplain, onPeek, onDelete, isExpanding },
  ref
) {
  const [selectedNode, setSelectedNode] = useState<INode | null>(null)
  const [position, setPosition] = useState<NodeContextMenuPosition | null>(null)

  // Peek card state
  const [peekNode, setPeekNode] = useState<INode | null>(null)
  const [peekPosition, setPeekPosition] = useState<NodeContextMenuPosition | null>(null)
  const [peekContent, setPeekContent] = useState('')
  const [isPeekStreaming, setIsPeekStreaming] = useState(false)

  const showContextMenu = useCallback((node: INode, pos: NodeContextMenuPosition) => {
    setSelectedNode(node)
    setPosition(pos)
  }, [])

  const hideContextMenu = useCallback(() => {
    setSelectedNode(null)
    setPosition(null)
  }, [])

  const getSelectedNode = useCallback(() => selectedNode, [selectedNode])

  const updatePosition = useCallback((pos: NodeContextMenuPosition) => {
    setPosition(pos)
    // Also update peek card position if it's visible for the same node
    if (peekNode && selectedNode && peekNode.id === selectedNode.id) {
      setPeekPosition(pos)
    }
  }, [peekNode, selectedNode])

  const showPeekCard = useCallback((node: INode, pos: NodeContextMenuPosition) => {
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

  const updatePeekPosition = useCallback((pos: NodeContextMenuPosition) => {
    setPeekPosition(pos)
  }, [])

  const setPeekStreaming = useCallback((isStreaming: boolean) => {
    setIsPeekStreaming(isStreaming)
  }, [])

  const getPeekNode = useCallback(() => peekNode, [peekNode])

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
  }), [showContextMenu, hideContextMenu, getSelectedNode, updatePosition, showPeekCard, hidePeekCard, updatePeekContent, updatePeekPosition, setPeekStreaming, getPeekNode])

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
