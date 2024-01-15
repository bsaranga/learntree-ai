import { useEffect, useRef, useState } from "react"

interface Position {
    x: number,
    y: number,
}

export default function Experiments() {

    const [offset, setOffset] = useState<Position>({ x: 0, y: 0 })
    const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
    const [dragging, setDragging] = useState(false);

    const positionCache = useRef<Position>({x: 0, y: 0});
    const divRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function moveHandler(event: MouseEvent) {
            if (dragging && event.buttons == 1) {
                const bounds = divRef.current!.getBoundingClientRect();
                setPosition({
                    x: Math.max(0, Math.min(event.x - offset.x + positionCache.current.x, window.innerWidth - bounds.width - 1)), 
                    y: Math.max(0, Math.min(event.y - offset.y + positionCache.current.y, window.innerHeight - bounds.height - 1)),
                })
            }
        }
        document.addEventListener("mousemove", moveHandler);

        return () => {
            document.removeEventListener("mousemove", moveHandler);
        }
    })

    return (
        <div>
            <div
            ref={divRef}
            onMouseDown={e => {
                setOffset({x: e.clientX, y: e.clientY});
                setDragging(true);
            }}
            onMouseUp={() => {
                setDragging(false)
                positionCache.current.x = position.x;
                positionCache.current.y = position.y;
            }}
            style={{
                position: "absolute",
                top: position.y,
                left: position.x,
                cursor: 'move'
            }}
            className="w-[50px] h-[50px] bg-folly-base rounded-md shadow-lg">
            </div>
        </div>
    )
}