export default function Toast({ children, text, type }: { children?: React.ReactNode, text?: string, type: 'info' | 'warning' | 'success' | 'error' }) {
    
    if (text != null && children != null) {
        throw new Error("Pass either a text prop or children. Not both.");
    }

    return (
        <div className={`
        group
        bg-slate-200 border-l-[5px] 
        ${type == 'info' && 'border-blue-500 hover:border-blue-400'}
        ${type == 'warning' && 'border-orange-500 hover:border-orange-400'}
        ${type == 'error' && 'border-folly-3'}
        ${type == 'success' && 'border-green-600'}
        shadow-md w-max py-3 px-3 rounded-[5px] relative
        hover:bg-slate-100 transition-colors`}>
            <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
            <div className="ml-1 mr-6 my-3 flex flex-col gap-1">
                { children || text?.split('\n').map((t,i) => <p key={i}>{t}</p>) }
            </div>
        </div>
    )
}