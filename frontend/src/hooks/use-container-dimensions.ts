import { useEffect, useRef, useState } from 'react'

interface Dimensions {
  width: number
  height: number
}

export function useContainerDimensions<T extends HTMLElement = HTMLDivElement>() {
  const containerRef = useRef<T>(null)
  const [dimensions, setDimensions] = useState<Dimensions>({ width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setDimensions({ width, height })
      }
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  return { containerRef, dimensions }
}
