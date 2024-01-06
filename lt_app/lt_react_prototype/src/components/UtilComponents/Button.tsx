import { ReactNode } from "react"

interface IProps {
    [prop: string]: any
    children: ReactNode
    type?: 'primary' | 'secondary' | 'text' | 'ghost'
    disabled?: boolean
    onClick?: (event: React.MouseEvent<HTMLElement>, ...args: any[]) => void;
}
export default function Buttton({ children, type, disabled, onClick }: IProps) {
    return (
        <>
        {
            (type == null || type == 'primary') &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? 'bg-folly-1 px-4 py-3 rounded-md' : 'bg-folly-base px-4 py-3 rounded-md hover:bg-folly-2 active:bg-folly-3' }>
                <div className="text-white select-none">{ children }</div>
            </button>
        }
        {
            type == 'secondary' &&
            <button onClick={ onClick } disabled={ disabled } className={disabled ? "ring-2 ring-inset ring-folly-1 px-4 py-3 rounded-md" : "group ring-2 ring-inset ring-folly-base px-4 py-3 rounded-md hover:bg-[#fce8eb] active:bg-folly-base active:ring-folly-1"}>
                <div className={disabled ? "text-folly-1 select-none" : "text-folly-base select-none group-active:text-white"}>{ children }</div>
            </button>
        }
        {
            type == 'text' &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? "px-4 py-3 rounded-md bg-slate-100" : "group px-4 py-3 rounded-md hover:bg-[#fce8eb]  active:bg-folly-base active:ring-folly-1"}>
                <div className={ disabled ? "text-folly-1" : "text-folly-base select-none group-active:text-white" }>{ children }</div>
            </button>
        }
        </>
    )
}