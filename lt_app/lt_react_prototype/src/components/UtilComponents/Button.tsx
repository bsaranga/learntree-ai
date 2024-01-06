import { ReactNode } from "react"

interface IProps {
    [prop: string]: any
    children?: ReactNode
    type?: 'primary' | 'secondary' | 'text' | 'ghost'
    disabled?: boolean
    onClick?: (event: React.MouseEvent<HTMLElement>, ...args: any[]) => void;
    icon?: any
}
export default function Buttton({ children, type, disabled, icon, onClick }: IProps) {
    return (
        <>
        {
            (type == null || type == 'primary') &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? 'h-12 bg-folly-1 px-4 py-3 rounded-md' : 'h-12 bg-folly-base px-4 py-3 rounded-md hover:bg-folly-2 active:bg-folly-3' }>
                <div className="flex gap-2 items-center">
                    { icon && <div className="w-6 text-white">{ icon }</div> }
                    { children && <div className="text-white select-none">{ children }</div>}
                </div>
            </button>
        }
        {
            type == 'secondary' &&
            <button onClick={ onClick } disabled={ disabled } className={disabled ? "h-12 ring-2 ring-inset ring-folly-1 px-4 py-3 rounded-md" : "h-12 group ring-2 ring-inset ring-folly-base px-4 py-3 rounded-md hover:bg-[#fce8eb] active:bg-folly-base active:ring-folly-1"}>
                <div className="flex gap-2 items-center">
                    { icon && <div className={ disabled ? "w-6 text-folly-1 group-active:text-white" : "w-6 text-folly-base group-active:text-white"}>{ icon }</div> }
                    { children && <div className={disabled ? "text-folly-1 select-none" : "text-folly-base select-none group-active:text-white"}>{ children }</div> }
                </div>
            </button>
        }
        {
            type == 'text' &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? "h-12 px-4 py-3 rounded-md bg-slate-100" : "h-12 group px-4 py-3 rounded-md hover:bg-[#fce8eb]  active:bg-folly-base active:ring-folly-1"}>
                <div className="flex gap-2 items-center">
                    { icon && <div className={ disabled ? "w-6 text-folly-1 group-active:text-white" : "w-6 text-folly-base group-active:text-white"}>{ icon }</div> }
                    { children && <div className={ disabled ? "text-folly-1" : "text-folly-base select-none group-active:text-white" }>{ children }</div> }
                </div>
            </button>
        }
        </>
    )
}