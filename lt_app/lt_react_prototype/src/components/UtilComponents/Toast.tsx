export default function Toast({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-slate-200 border-l-[5px] border-blue-400 shadow-md w-max py-3 px-3 rounded-[5px] relative">
            <button className="absolute top-2 right-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
            <div className="ml-1 mr-6 my-3 flex flex-col gap-1">
                { children }
            </div>
        </div>
    )
}