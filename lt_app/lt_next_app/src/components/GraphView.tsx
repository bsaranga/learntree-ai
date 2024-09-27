'use client'

import { IConceptMap } from "@/interfaces/conceptmap"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMap}) {
    console.log(cmapMetadata);
    return (
        <div>This is the graph...</div>
    )
}