import { useEffect, useRef, useState } from "react"

export function Input({ placeholder }: { placeholder?: string }) {

    const [textContent, setTextContent] = useState<string | null>('');
    const [focused, setFocused] = useState(false);
    const divRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        console.log('focus trigger')
    }, [focused])

    return (
        <div ref={divRef} onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className='focus:outline-none border-b-4 border-b-folly-1 w-max h-10 py-2 font-medium min-w-32'
            contentEditable={true}
            onKeyDown={e => setTextContent((e.target as HTMLDivElement).textContent)}>
            {
               !focused && <div className="text-slate-400">{placeholder}</div>
            }
        </div>
    )
}