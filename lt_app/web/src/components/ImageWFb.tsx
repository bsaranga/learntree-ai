'use client'

import { useEffect, useRef } from "react"

/* eslint-disable @next/next/no-img-element */
export default function ImageWFb({src, alt, className}: {src: string, alt: string, className?: string}) {
    
    const imgRef = useRef<HTMLImageElement>(null);

    function handleFallback() {
        if (!imgRef.current) return;

        if (imgRef.current.naturalWidth === 0 && imgRef.current.naturalHeight === 0) {
            imgRef.current.src = "/fallback.png";
        } else {
            imgRef.current.src = src;
        }
    }

    return <img onLoad={handleFallback} ref={imgRef} className={className} src={src} alt={alt} />
}