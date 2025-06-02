'use client'

import { useContext } from "react"
import { GraphContext } from "./GraphContext"

function GraphTitle() {
    const {cmap_name, cmap_field} = useContext(GraphContext)
    return (
        <div id="concept-map-header" className="p-4 absolute mt-4 ml-4 z-50">
            <div className="w-[25rem] break-keep flex flex-col">
                <span className="text-slate-500 dark:text-slate-300 text-sm">{cmap_field}</span>
                <span className="font-semibold text-lg text-slate-700 dark:text-slate-100">{cmap_name}</span>
            </div>
        </div>
    )
}

export { GraphTitle }