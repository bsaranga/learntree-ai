interface ContextMenuEntry {
	displayName: string;
	type?: "warning";
	callback: () => void;
}

export default function ContextMenu({ entries, show, toggleDisplayState }: { entries: ContextMenuEntry[], show: boolean, toggleDisplayState: () => void }) {

    const clickHandlers = entries.map(entry => {
        return () => {
            toggleDisplayState();
            entry.callback();
        }
    })

	return (
        show && 
        <div className="bg-white shadow-md rounded-md overflow-hidden">
        {
            entries.map((entry, index) => <div 
                key={index}
                onClick={clickHandlers[index]}
                className={`hover:bg-blue-200 px-4 py-3 ${entry?.type == 'warning' ? 'text-red-600' : 'text-slate-900'}`}>
                    { entry.displayName }
                </div>)
        }
        </div>
    )
}
