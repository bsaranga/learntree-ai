'use client'

import { Progress } from "../ui/progress"

function GraphTitle({name, field}: {name: string, field: string}) {
    return (
        <div id="concept-map-header" className="p-4 absolute">
            <div className="w-[350px] break-keep">
                <span className="font-semibold text-lg text-slate-700">{name}</span>
                <span className="ml-1 text-slate-600">({field})</span>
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