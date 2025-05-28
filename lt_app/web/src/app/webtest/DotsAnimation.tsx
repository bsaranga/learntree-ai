'use client'
import { initAnimation, animate, setProps } from './dots_animation'
import { useLayoutEffect, useRef } from "react"

export default function DotsAnimation({bgColor, dotColor, lineColor, opacity}: {bgColor: string, dotColor: string, lineColor: string, opacity: number}) {

    const loadingContainerRef = useRef<HTMLDivElement>(null);
    const dotCanvasRef = useRef<HTMLCanvasElement>(null);
    
    useLayoutEffect(() => {
        if (loadingContainerRef.current && dotCanvasRef.current) {
            const context = dotCanvasRef.current.getContext('2d');
            setProps(loadingContainerRef.current, dotCanvasRef.current, context, bgColor, dotColor, lineColor);
            initAnimation();
            animate();
        }
    }, [bgColor, dotColor, lineColor]);

    return <div style={{opacity: opacity}} className={`w-full h-full relative`} ref={loadingContainerRef} id="loadingContainer">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-gradient bg-size-up bg-[linear-gradient(to_right,#444547,#e0e7ff,#444547)] bg-clip-text text-transparent">
            Thinking...
        </div>
        <canvas ref={dotCanvasRef} id="dotCanvas"></canvas>
    </div>
}