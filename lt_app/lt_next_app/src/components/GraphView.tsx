'use client'

import { IConceptMapFull } from "@/interfaces/conceptmap"
import { Progress } from "./ui/progress"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapFull}) {
    return (
        <div>
            <div id="concept-map-header" className="p-4">
                <div className="w-[350px] break-keep">
                    <span className="font-semibold text-lg text-slate-700">{cmapMetadata.name}</span>
                    <span className="ml-1 text-slate-600">({cmapMetadata.field})</span>
                </div>
            </div>
            <div className="w-[420px] flex flex-col gap-2">
                <Progress value={39} />
                <div className="self-center text-slate-600">Generating Concept Map</div>
            </div>
        </div>
    )
}