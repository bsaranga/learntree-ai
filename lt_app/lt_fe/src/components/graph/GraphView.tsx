'use client'

import { useEffect, useState } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"
import { neoFetchClient } from "@/lib/clientUtils"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {
    const [progress, setProgress] = useState(0)
    const showLoader = progress < 100;

    useEffect(() => {
        const progressController = new AbortController();

        (async () => {
            try {
                const response = await neoFetchClient(`/cmapmetadata/${cmapMetadata.id}/progress`, { signal: progressController.signal })
                for await (const progress of response.body!) {
                    if (progressController.signal.aborted) {
                        break;
                    }
                    const chunk = new TextDecoder().decode(progress)
                    setProgress(Number(JSON.parse(chunk).progress))
                }   
            } catch (error: any) {
                if (error.name === 'AbortError') {
                    console.log(error.message)
                } else {
                    console.error(error)
                }
            }
        })()

        return () => {
            progressController.abort();
            console.log('Component unmounted');
        }
    }, [setProgress, cmapMetadata.id])

    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            { showLoader ? <Loader message="Loading Concept Map" percentage={progress}/> : null }
        </div>
    )
}