import { useEffect, useLayoutEffect, useRef, useState } from "react"

interface Position {
    x: number,
    y: number,
}

interface IDraggable {
    children: React.ReactElement, 
    initialPos?: Position, 
    parentName?: string, 
    relativeParent?: boolean
    busy?: boolean,
}

export default function Draggable({ children, initialPos, parentName, relativeParent, busy = false }: IDraggable) {
    
    if ((children as any).length != undefined) {
        throw new Error("Only a single child is accepted for Draggable");
    }

    const parent = useRef<DOMRect | null>(null);
    const elementBoundsRef = useRef<DOMRect | null>(null);
    const [offset, setOffset] = useState<Position>({ x: 0, y: 0 })
    const [position, setPosition] = useState<Position>({ x: initialPos?.x ?? 0, y: initialPos?.y ?? 0 })
    const [dragging, setDragging] = useState(false);

    const positionCache = useRef<Position>({x: initialPos?.x ?? 0, y: initialPos?.y ?? 0});
    const divRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        elementBoundsRef.current = divRef.current!.getBoundingClientRect();
        
        if (parentName != null) {
            const parentElement = document.getElementsByClassName(parentName);
            if (parentElement.length > 1) throw new Error(`There were multiple elements with className "${parentName}"`);
            parent.current = parentElement[0].getBoundingClientRect();

            const newInitialPosition: Position | null = { 
                x: (initialPos?.x ?? 0) + parent.current.x, 
                y: (initialPos?.y ?? 0) + parent.current.y 
            }

            if (newInitialPosition != null) {
                
                const newInitPosState = {
                    x: Math.max(parent.current ? parent.current.x : 0, Math.min(newInitialPosition.x - elementBoundsRef.current!.width, (parent.current ? (parent.current.width + parent.current.x) : window.innerWidth) - elementBoundsRef.current!.width - 1)),
                    y: Math.max(parent.current ? parent.current.y : 0, Math.min(newInitialPosition.y - elementBoundsRef.current!.height, (parent.current ? (parent.current.height + parent.current.y) : window.innerHeight) - elementBoundsRef.current!.height - 1))
                }

                setPosition(newInitPosState);
                positionCache.current = newInitPosState;
            }
        }
    }, [parentName, initialPos])

    useEffect(() => {
        function moveHandler(event: MouseEvent) {
            const parentX = relativeParent ? 0 : (parent.current ? parent.current.x : 0);
            const parentY = relativeParent ? 0 : (parent.current ? parent.current.y : 0);

            if (dragging && event.buttons == 1) {
                setPosition({
                    x: Math.max(parentX, Math.min(event.x - offset.x + positionCache.current.x, (parent.current ? (parent.current.width + parentX) : window.innerWidth) - elementBoundsRef.current!.width - 1)),
                    y: Math.max(parentY, Math.min(event.y - offset.y + positionCache.current.y, (parent.current ? (parent.current.height + parentY) : window.innerHeight) - elementBoundsRef.current!.height - 1)),
                })
            } else if (dragging) {
                setDragging(false)
                positionCache.current.x = position.x;
                positionCache.current.y = position.y;
            }
        }

        document.addEventListener("pointermove", moveHandler);

        return () => {
            document.removeEventListener("pointermove", moveHandler);
        }
    })

    return (
        <div
            ref={divRef}
            onPointerDown={e => {
                if (!busy) {
                    setOffset({x: e.clientX, y: e.clientY});
                    setDragging(true);
                }
            }}
            onPointerUp={() => {
                if (!busy) {
                    setDragging(false)
                    positionCache.current.x = position.x;
                    positionCache.current.y = position.y;
                }
            }}
            style={{
                position: "absolute",
                top: position.y,
                left: position.x,
                cursor: busy ? 'wait' : 'move'
            }}>
                { children }
        </div>
    )
}