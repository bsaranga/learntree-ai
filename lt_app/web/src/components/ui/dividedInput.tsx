import * as React from "react"

import { cn } from "@/components/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  pillText: string
}

const DividedInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    
    const pillText = props.pillText;
    delete (props as any).pillText;

    function pasteHandler(event: React.ClipboardEvent<HTMLInputElement>) {
      event.preventDefault();
      const pastedData = (event.clipboardData || (window as any).clipboardData).getData('text');
      const cleanedData = pastedData.replace(/^https?:\/\//, '');
      (event.target as any).value = cleanedData;
    }

    return (
      <div className="flex">
        <span className="select-none pt-[5px] bg-slate-100 h-9 pl-2 pr-2 border rounded-r-none rounded-md text-sm shadow-xs transition-colors text-slate-500">{pillText}</span>
        <input onPaste={pasteHandler} type={type} className={cn("flex h-9 w-full rounded-md border border-l-0 rounded-l-none border-slate-200 bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:placeholder:text-slate-400 dark:focus-visible:ring-slate-300", className)} ref={ref} {...props} />
      </div>
    )
  }
)
DividedInput.displayName = "DividedInput"

export { DividedInput }
