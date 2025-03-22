'use client'

import { useRef, memo } from "react"

/* eslint-disable @next/next/no-img-element */
function ImageWFb({src, alt, className}: {src: string, alt: string, className?: string}) {
    
    const imgRef = useRef<HTMLImageElement>(null);

    function handleError(e: React.SyntheticEvent<HTMLImageElement, Event>) {
        (e.target as any).onerror = null;
        if (imgRef.current) {
            imgRef.current.src = "/fallback.png";
        }
    }

    return <img onError={handleError} ref={imgRef} className={className} src={src} alt={alt} />
}

export default memo(ImageWFb)