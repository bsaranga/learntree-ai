import { useEffect, useState } from "react"
import { GetExploredConcepMaps } from "../../Explore/Services/ConceptMapService";
import { TrashIcon } from "@heroicons/react/24/outline";

function NoConceptMapHistoryNotice({visible}: {visible: boolean}) {
    return (
        visible &&
        <div className="flex-grow flex flex-col justify-center items-center">
            <div className="w-56 text-center text-slate-500">You haven't explored any concept maps yet.</div>
        </div>
    )
}

function ExploredConcepMaps({exploredConceptMaps}: {exploredConceptMaps: ExploredConceptMap[]}) {
    
    function handleConceptMapDelete(conceptMapId: string) {
        console.log(`Deleting concept map with id: ${conceptMapId}`);
    }

    return (
        <div className="flex-grow flex flex-col mt-4 gap-4 px-4">
            {
                exploredConceptMaps.map((cmap, i) => (
                    <div key={i} className="group flex items-center justify-between bg-white shadow-sm ring-2 ring-slate-100 rounded-md py-2 px-4">
                        <div className="flex flex-col gap-1">
                            <div className="text-slate-500 text-sm select-none">#{cmap.field}</div>
                            <div className="font-medium select-none">{cmap.topic}</div>
                        </div>
                        <TrashIcon onClick={() => handleConceptMapDelete(cmap.conceptMapId)} className="text-slate-400 hover:text-red-500 active:text-red-800 opacity-0 group-hover:opacity-100" width={16}/>
                    </div>
                ))
            }
        </div>
    )
}

export default function ConceptMapHistory({visible}: {visible: boolean}) {

    const [history, setHistory] = useState<ExploredConceptMap[]>([]);
    const noHistory = () => history.length == 0;

    useEffect(() => {
        GetExploredConcepMaps().then(data => {
            setHistory(data);
        })
    }, [])

    return (
        visible &&
        <div className="h-full flex flex-col">
            <div className="mt-4 ml-4">
                <div className="text-lg font-medium">Concept Map History</div>
            </div>
            <NoConceptMapHistoryNotice visible={noHistory()}/>
            <ExploredConcepMaps exploredConceptMaps={history} />
        </div>
    )
}