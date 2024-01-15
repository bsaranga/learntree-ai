import { useEffect, useState } from "react"

interface Position {
    x: number,
    y: number,
}

export default function Experiments() {

    const [offset, setOffset] = useState<Position>({ x: 0, y: 0 })
    const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        function moveHandler(event: MouseEvent) {
            if (dragging)
                setPosition({ x: event.x - offset.x, y: event.y - offset.y })
        }
        document.addEventListener("mousemove", moveHandler);

        return () => {
            document.removeEventListener("mousemove", moveHandler);
        }
    })

    console.log(`Render\nState: position: (${position.x}, ${position.y})`)

    return (
        <div className="relative">
            <div
             onMouseDown={e => {
                setOffset({x: e.clientX, y: e.clientY});
                setDragging(true);
             }}
             onMouseUp={(e) => {
                setDragging(false)
            }}
             style={{
                position: "absolute",
                top: position.y,
                left: position.x,
                cursor: 'move'
             }}
             className="w-[100px] h-[100px] bg-slate-600">
            </div>
        </div>
    )
}