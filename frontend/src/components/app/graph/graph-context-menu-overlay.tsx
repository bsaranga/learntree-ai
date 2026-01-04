import { forwardRef, useImperativeHandle, useState, useCallback } from 'react'
import { NodeContextMenu } from './node-context-menu'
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
}

interface GraphContextMenuOverlayProps {
  onExpand: (node: INode) => void
  onExplain: (node: INode) => void
  onDelete: (node: INode) => void
  isExpanding: boolean
}

export const GraphContextMenuOverlay = forwardRef<
  GraphContextMenuOverlayHandle,
  GraphContextMenuOverlayProps
>(function GraphContextMenuOverlay(
  { onExpand, onExplain, onDelete, isExpanding },
  ref
) {
  const [selectedNode, setSelectedNode] = useState<INode | null>(null)
  const [position, setPosition] = useState<NodeContextMenuPosition | null>(null)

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
  }, [])

  useImperativeHandle(ref, () => ({
    showContextMenu,
    hideContextMenu,
    getSelectedNode,
    updatePosition,
  }), [showContextMenu, hideContextMenu, getSelectedNode, updatePosition])

  if (!selectedNode || !position) {
    return null
  }

  return (
    <NodeContextMenu
      node={selectedNode}
      position={position}
      onExpand={onExpand}
      isExpanding={isExpanding}
      onExplain={onExplain}
      onDelete={onDelete}
    />
  )
})
