'use client'

import { useEffect, useState } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"
import { neoFetchClient } from "@/lib/clientUtils"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {
    const [progress, setProgress] = useState(0)
    const showLoader = progress < 100;

    useEffect(() => {
        (async () => {
            const response = await neoFetchClient(`/cmapmetadata/${cmapMetadata.id}/progress`)
            for await (const progress of response.body!) {
                const chunk = new TextDecoder().decode(progress)
                setProgress(Number(JSON.parse(chunk).progress))
            }
        })()
    }, [setProgress, cmapMetadata.id])

    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            { showLoader ? <Loader message="Loading Concept Map" percentage={progress}/> : null }
        </div>
    )
}