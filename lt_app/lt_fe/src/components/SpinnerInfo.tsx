'use client'
import { useEffect, useState } from "react";
import "./custom.css"
import { cn } from "@/components/lib/utils"

export default function SpinnerInfo({visible, message}: {visible: boolean, message: string}) {
    
    const [shouldRender, setShouldRender] = useState(visible);
    const [isFadingOut, setIsFadingOut] = useState(false);

    useEffect(() => {
        if (visible) {
            setShouldRender(true);
            setIsFadingOut(false);
        } else if (!visible && shouldRender) {
            setIsFadingOut(true);
            const to = setTimeout(() => {
                setShouldRender(false);
                clearTimeout(to);
            }, 500);
        }
    }, [visible, shouldRender]);
  
    return shouldRender ? (
        <div className={cn("z-10000 absolute select-none bg-slate-400 bg-opacity-70 text-slate-400 p-2 w-screen h-screen flex flex-col justify-center items-center gap-3", "__fade", isFadingOut ? "__fade-out" : "__fade-in")}>
            <div className="w-12 h-12 border-[6px] border-t-transparent border-slate-100 rounded-full animate-spin"></div>
            <div className="text-white">{message}</div>
        </div>
    ) : null;
}