import { ReactElement } from "react";
import LtGlyph from "./LtGlyph";

export default function ResponseCard({ response, children }: { response: string | ReactElement, children?: any | any[] }) {
    return (
        <div className="bg-white shadow-md pl-7 py-6 rounded-md flex items-center gap-6 mb-4">
            <LtGlyph color="rgb(220,220,220)" scale={0.18}/>
            <div className="w-[750px] flex flex-col mr-8">
                <p style={{ lineHeight: 1.5 }}>{ response }</p>
                {
                    children != null &&
                    <div className="mt-2 flex flex-col gap-2">
                        { children }
                    </div>
                }
            </div>
        </div>
    )
}