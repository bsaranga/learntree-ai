'use client'

import { Progress } from "../ui/progress"

function GraphTitle({name, field}: {name: string, field: string}) {
    return (
        <div id="concept-map-header" className="p-4 absolute mt-4 ml-4 z-50">
            <div className="w-[25rem] break-keep flex flex-col">
                <span className="text-slate-500 text-sm">{field}</span>
                <span className="font-semibold text-lg text-slate-700">{name}</span>
            </div>
        </div>
    )
}

function Loader({message, percentage}: {message: string, percentage: number}) {

    return (
        <div className="flex h-full justify-center items-center">
            <div className="w-[420px] flex flex-col gap-2">
                <Progress value={percentage} />
                <div className="self-center text-slate-600">{message}</div>
            </div>
        </div>
    )
}

export { GraphTitle, Loader }