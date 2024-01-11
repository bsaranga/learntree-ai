import { useEffect, useState } from "react"

export function Input({ placeholder, onChange, size='default' }: { placeholder?: string, size?: 'default' | 'large', onChange?: (text: string) => void }) {
    const [value, setValue] = useState<string>('')
    const [focused, setFocused] = useState(false)

    useEffect(() => {
        if (onChange != null)
            onChange(value)

    }, [value, onChange])

    return (
        <div className={`${focused ? 'border-b-folly-base' : 'border-b-folly-1'} ${ size === 'default' ? 'h-10' : 'h-12'} w-min text-nowrap bg-slate-100 focus:outline-none border-b-4 font-medium`}>
            <div style={{ visibility: 'hidden', height: 0 }} className={ size === 'default' ? 'px-4' : 'px-8'}>{(value == '') ? placeholder : value}</div>
            <input 
                type="text" 
                onFocus={() => setFocused(true)} 
                onChange={t => setValue(t.target.value.trimStart())}
                onBlur={() => setFocused(false)}
                maxLength={40} 
                value={value} 
                placeholder={placeholder}
                className={`${size === 'default' ? 'text-base' : 'text-lg mt-1'} w-full focus:outline-none px-2 py-2 bg-slate-100`}/>
        </div>
    )
}