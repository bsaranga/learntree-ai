'use client'

import { useEffect, useState } from "react"
import { GraphTitle, Loader } from "./GraphUtils"
import { IConceptMapResponse } from "@/interfaces/conceptmap"
import { neoFetchClient } from "@/lib/clientUtils"
import { toast } from "sonner"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapResponse}) {
    const [progress, setProgress] = useState(0)
    const [showLoader, setShowLoader] = useState(progress < 100)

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

                    if (Object.hasOwn(JSON.parse(chunk), 'message')) {
                        switch (JSON.parse(chunk).message) {
                            case 'task_not_started':
                                toast.error('Concept map initialization error, task not started');
                                setShowLoader(false);
                                break;
                            case 'task_completed':
                                setShowLoader(false);
                                break;
                            default:
                                break;
                        }
                    }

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

    useEffect(() => {
        if (showLoader == false) {
            (async () => {
                try {
                    const response = await (await neoFetchClient(`/graph/${cmapMetadata.id}`)).json()
                    console.log(response)
                } catch (error: any) {
                    console.error(error)
                }
            })()
        }
    }, [showLoader, cmapMetadata.id])

    return (
        <div className="h-full w-full flex flex-col">
            <GraphTitle name={cmapMetadata.name} field={cmapMetadata.field} />
            { showLoader ? <Loader message="Loading Concept Map" percentage={progress}/> : null }
        </div>
    )
}