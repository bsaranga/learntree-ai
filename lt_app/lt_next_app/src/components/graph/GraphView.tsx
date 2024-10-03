'use client'

import { IConceptMapFull } from "@/interfaces/conceptmap"
import { GraphTitle, Loader } from "./GraphUtils"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapFull}) {
    return (
        <div className="h-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            <Loader message="Loading Concept Map" percentage={38} />
        </div>
    )
}