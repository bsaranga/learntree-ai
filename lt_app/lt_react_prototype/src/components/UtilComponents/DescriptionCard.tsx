import { autoCapitalizePhrase } from "../../utilities";
import { ArrowLongRightIcon } from "@heroicons/react/24/outline";

export default function DescriptionCard({ source, target, description, toggleVisibility }: { source: string, target: string, description: string, toggleVisibility: () => void }) {


    const closeHandler = () => {
        toggleVisibility();
    }

    return (
        <div className='bg-slate-100 shadow-md w-[450px] py-3 px-3 rounded-[5px] relative hover:bg-white transition-colors'>
            <button onClick={closeHandler} className="absolute top-2 right-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
            <div className="ml-1 mr-4 my-3 flex flex-col gap-1 select-none">
                <div className="flex gap-2 font-semibold mb-2">{autoCapitalizePhrase(source)}<div className="w-5"><ArrowLongRightIcon/></div> {autoCapitalizePhrase(target)}</div>
                { description }
            </div>
        </div>
    )
}