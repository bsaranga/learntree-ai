import { useLayoutEffect, useRef } from "react";

export default function MathExp({ expression, index }: {expression: string, index: number}) {
    
    const elementRef = useRef<HTMLSpanElement>(null);
    const katexLib = useRef((window as any).katex);

    useLayoutEffect(() => {
        const exp_mod = expression.replace(/\\\\/g, '\\');
        katexLib.current.render(exp_mod, elementRef.current, { throwOnError: false });
    });

    return (
        <span className="rounded-sm px-[1.8px] py-[2.5px] hover:bg-blue-100 hover:ring-1" key={index} ref={elementRef}></span>
    )
}