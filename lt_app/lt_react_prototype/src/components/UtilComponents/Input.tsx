import { useEffect, useRef, useState } from "react"

export function Input({textContent, placeholder}: {textContent?: string, placeholder?: string}) {

    const ref = useRef<HTMLDivElement>(null);
    const defaultPlaceholder = 'Default placeholder';
    const [_placeHolder, _setPlaceHolder] = useState(defaultPlaceholder);
    const [_textContent, _setTextContent] = useState(textContent || _placeHolder);

    useEffect(() => {
        console.log('exec')
        if (placeholder != null) {
            _setPlaceHolder(placeholder);
        
            if (textContent == null || textContent == '') {
                _setTextContent(placeholder);
            }
        }

        if (placeholder == null || placeholder == '') {
            _setPlaceHolder(defaultPlaceholder);
        }
    }, [placeholder, textContent])

    return (
        <div ref={ref} 
            className={`${placeholder ? 'text-slate-400' : 'text-slate-950'} focus:outline-none border-b-4 border-b-folly-1 w-max py-2 font-medium min-w-32`}
            contentEditable={true}
            onChange={e => console.log(e)}>
                {_textContent}
        </div>
    )
}