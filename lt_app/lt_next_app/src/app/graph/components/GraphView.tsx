'use client'

import { useLayoutEffect } from "react"

export default function GraphView() {
    useLayoutEffect(() => {
        console.log((window as any)["__state"]);
    }, [])
    return (
        <div>This is the graph...</div>
    )
}