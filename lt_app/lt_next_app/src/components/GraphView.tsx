'use client'

import { IConceptMapFull } from "@/interfaces/conceptmap"

export default function GraphView({cmapMetadata}: {cmapMetadata: IConceptMapFull}) {
    return (
        <div>
            <div className="w-[350px] break-keep">
                <span className="font-semibold text-lg text-slate-700">{cmapMetadata.name}</span>
                <span className="ml-1 text-slate-600">({cmapMetadata.field})</span>
            </div>
        </div>
    )
}