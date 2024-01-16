import { useEffect, useRef, useState } from "react"

interface Position {
    x: number,
    y: number,
}

export default function Draggable({ children, initialPos }: { children: React.ReactElement, initialPos?: Position }) {
    if ((children as any).length != undefined) {
        throw new Error("Only a single child is accepted for Draggable");
    }

    const [offset, setOffset] = useState<Position>({ x: 0, y: 0 })
    const [position, setPosition] = useState<Position>({ x: initialPos?.x ?? 0, y: initialPos?.y ?? 0 })
    const [dragging, setDragging] = useState(false);

    const positionCache = useRef<Position>({x: initialPos?.x ?? 0, y: initialPos?.y ?? 0});
    const divRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function moveHandler(event: MouseEvent) {
            if (dragging && event.buttons == 1) {
                const bounds = divRef.current!.getBoundingClientRect();
                setPosition({
                    x: Math.max(0, Math.min(event.x - offset.x + positionCache.current.x, window.innerWidth - bounds.width - 1)), 
                    y: Math.max(0, Math.min(event.y - offset.y + positionCache.current.y, window.innerHeight - bounds.height - 1)),
                })
            } else if (dragging) {
                setDragging(false)
                positionCache.current.x = position.x;
                positionCache.current.y = position.y;
            }
        }
        document.addEventListener("mousemove", moveHandler);

        return () => {
            document.removeEventListener("mousemove", moveHandler);
        }
    })

    return (
        <div
            ref={divRef}
            onPointerDown={e => {
                setOffset({x: e.clientX, y: e.clientY});
                setDragging(true);
            }}
            onPointerUp={() => {
                setDragging(false)
                positionCache.current.x = position.x;
                positionCache.current.y = position.y;
            }}
            style={{
                position: "absolute",
                top: position.y,
                left: position.x,
                cursor: 'move'
            }}>
                { children }
        </div>
    )
}