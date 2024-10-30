'use client'

import { useEffect } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {

    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            <Loader message="Loading Concept Map" percentage={38} />
        </div>
    )
}