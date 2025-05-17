'use client'
import { initAnimation, animate, setProps } from './dots_animation'
import { useLayoutEffect, useRef } from "react"

export default function DotsAnimation() {

    const loadingContainerRef = useRef<HTMLDivElement>(null);
    const dotCanvasRef = useRef<HTMLCanvasElement>(null);
    
    useLayoutEffect(() => {
        if (loadingContainerRef.current && dotCanvasRef.current) {
            const context = dotCanvasRef.current.getContext('2d');
            setProps(loadingContainerRef.current, dotCanvasRef.current, context, "rgba(4 23 21 / 0.49)");
            initAnimation();
            animate();
        }
    }, []);

    return <div className={`w-full h-full relative`} ref={loadingContainerRef} id="loadingContainer">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            Thinking...
        </div>
        <canvas ref={dotCanvasRef} id="dotCanvas"></canvas>
    </div>
}