import { useState } from "react"

export function Input({ placeholder }: { placeholder?: string }) {

    const [value, setValue] = useState<string>('')

    return (
        <div className="w-min text-nowrap bg-slate-100 focus:outline-none border-b-4 border-b-folly-1 font-medium">
            <div style={{ visibility: 'hidden', height: 0 }} className="px-2 border-2">{(value == '') ? placeholder : value}</div>
            <input type="text" value={value} onChange={t => setValue(t.target.value)} placeholder={placeholder} className="w-full focus:outline-none px-2 py-2 bg-slate-100"/>
        </div>
    )
}