import { ReactNode } from "react"

interface IProps {
    [prop: string]: any
    children: ReactNode
}
export default function Buttton({ children }: IProps) {
    return (
        <button className="bg-[#F1485F] px-3 py-2 rounded-md hover:bg-blue-400 active:bg-blue-600 active:border-b-[2px] active:border-blue-300">
            <div className="text-white select-none">{ children }</div>
        </button>
    )
}