import { ReactNode } from "react"

interface IProps {
    [prop: string]: any;
    children?: ReactNode;
    type?: 'primary' | 'secondary' | 'text' | 'ghost';
    disabled?: boolean;
    onClick?: (event: React.MouseEvent<HTMLElement>, ...args: any[]) => void;
    icon?: any;
    busy?: boolean;
    busyText?: string;
}
export default function Buttton({ children, type, disabled, icon, busy, busyText, onClick }: IProps) {
    return (
        <>
        {
            (type == null || type == 'primary') &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? 'h-10 bg-folly-1 px-4 rounded-md' : 'h-10 bg-folly-base px-4 rounded-md hover:bg-folly-2 active:bg-folly-3' }>
                {
                    !busy ?
                    <div className="flex gap-2 items-center">
                    { icon && <div className="w-6 text-white">{ icon }</div> }
                    { children && <div className="text-white select-none">{ children }</div>}
                    </div> :
                    <div className="flex gap-2 items-center">
                        <svg
                            className="white animate-spin"
                            viewBox="0 0 64 64"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                        >
                            <path
                                d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
                                stroke="white"
                                strokeWidth="6"
                                opacity={0.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            ></path>
                            <path
                                d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
                                stroke="white"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="text-folly-base"
                            ></path>
                        </svg>
                        <div className="text-white select-none">{ busyText }</div>
                    </div>
                }
            </button>
        }
        {
            type == 'secondary' &&
            <button onClick={ onClick } disabled={ disabled } className={disabled ? "h-10 ring-2 ring-inset ring-folly-1 px-4 rounded-md" : "h-10 group ring-2 ring-inset ring-folly-base px-4 rounded-md hover:bg-[#fce8eb] active:bg-folly-base active:ring-folly-1"}>
                <div className="flex gap-2 items-center">
                    { icon && <div className={ disabled ? "w-6 text-folly-1 group-active:text-white" : "w-6 text-folly-base group-active:text-white"}>{ icon }</div> }
                    { children && <div className={disabled ? "text-folly-1 select-none" : "text-folly-base select-none group-active:text-white"}>{ children }</div> }
                </div>
            </button>
        }
        {
            type == 'text' &&
            <button onClick={ onClick } disabled={ disabled } className={ disabled ? "h-10 px-4 rounded-md bg-slate-100" : "h-10 group px-4 rounded-md hover:bg-[#fce8eb]  active:bg-folly-base active:ring-folly-1"}>
                <div className="flex gap-2 items-center">
                    { icon && <div className={ disabled ? "w-6 text-folly-1 group-active:text-white" : "w-6 text-folly-base group-active:text-white"}>{ icon }</div> }
                    { children && <div className={ disabled ? "text-folly-1" : "text-folly-base select-none group-active:text-white" }>{ children }</div> }
                </div>
            </button>
        }
        </>
    )
}