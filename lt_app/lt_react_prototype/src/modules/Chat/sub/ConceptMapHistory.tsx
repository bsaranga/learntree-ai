import { useEffect, useState } from "react"
import { GetExploredConcepMaps, UnexploreConceptMap } from "../../Explore/Services/ConceptMapService";
import { TrashIcon } from "@heroicons/react/24/outline";
import { createCustomEvent, publishEvent } from "../../../events/PubSub";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { categorizeTimeFromNow, timeCategoryOrder } from "../../../utilities";

const reloadHistoryEvent = createCustomEvent('reload-history', {});
export { reloadHistoryEvent }

function NoConceptMapHistoryNotice({visible}: {visible: boolean}) {
    return (
        visible &&
        <div className="flex-grow flex flex-col justify-center items-center">
            <div className="w-56 text-center text-slate-500">You haven't explored any concept maps yet.</div>
        </div>
    )
}

function ExploredConcepMaps({ exploredConceptMaps, deleteCountSetter, goToGraph }: { exploredConceptMaps: ExploredConceptMap[] , deleteCountSetter: React.Dispatch<React.SetStateAction<number>>, goToGraph: (topic: string, field: string, isExplored: boolean, conceptMapId: string) => Promise<void>}) {
    
    function handleConceptMapDelete(conceptMapId: string) {
        UnexploreConceptMap(conceptMapId).then(resp => {
            if (resp) {
                publishEvent(reloadHistoryEvent);
                deleteCountSetter(prev => prev + 1);
            }
        })
    }

    function groupByDate(conceptMaps: ExploredConceptMap[]) {
        const dd: { [key: string]: ExploredConceptMap[] } = {};

        for (let cmap of conceptMaps) {
            const d = dayjs(cmap.lastExploredOn);
            const date = categorizeTimeFromNow(d);
            if (dd[date]) {
                dd[date].push(cmap);
            } else {
                dd[date] = [cmap];
            }
        }

        return dd;
    }

    //console.log(Object.entries(groupByDate(exploredConceptMaps)))

    return (
        <div className="flex-grow flex flex-col mt-4 gap-4 px-4 overflow-y-scroll">
            {
                Object.entries(groupByDate(exploredConceptMaps))
                    .sort(([date1], [date2]) => {
                        return timeCategoryOrder.indexOf(date1) - timeCategoryOrder.indexOf(date2);
                    })
                    .map(([date, cmap], i) => {
                    return (
                        <div key={i} className="flex flex-col gap-4">
                            <div className="text-slate-500 text-sm mt-4">{date}</div>
                            {
                                cmap
                                    .sort((a, b) => {
                                        if (a.lastExploredOn! > b.lastExploredOn!) return -1;
                                        if (a.lastExploredOn! < b.lastExploredOn!) return 1;
                                        return 0;
                                    })
                                    .map((cmap, i) => {
                                        return <Link onClick={() => goToGraph(cmap.topic, cmap.field, true, cmap.conceptMapId)} state={{ isExplored: true }} key={i} to={`/explore/${cmap.conceptMapId}`}>
                                            <div key={i} className="group flex items-center justify-between bg-white shadow-sm ring-2 ring-slate-100 rounded-md py-2 px-4">
                                                <div className="flex flex-col gap-1">
                                                    <div className="text-slate-500 text-sm select-none">#{cmap.field}</div>
                                                    <div className="font-medium select-none">{cmap.topic}</div>
                                                </div>
                                                <TrashIcon onClick={() => handleConceptMapDelete(cmap.conceptMapId)} className="text-slate-400 hover:text-red-500 active:text-red-800 opacity-0 group-hover:opacity-100" width={16}/>
                                            </div>
                                        </Link>
                                    })
                            }
                        </div>
                    )
                })
            }
        </div>
    )
}

export default function ConceptMapHistory({ visible, goToGraph }: { visible: boolean, goToGraph: (topic: string, field: string, isExplored: boolean, conceptMapId: string) => Promise<void> }) {

    const [history, setHistory] = useState<ExploredConceptMap[]>([]);
    const noHistory = () => history.length == 0;
    const [deleteCount, setDeleteCount] = useState(0);

    useEffect(() => {
        GetExploredConcepMaps().then(data => {
            setHistory(data);
        })
    }, [deleteCount])

    return (
        visible &&
        <div className="h-full flex flex-col">
            <div className="mt-4 ml-4">
                <div className="text-lg font-medium">Concept Map History</div>
            </div>
            <NoConceptMapHistoryNotice visible={noHistory()}/>
            <ExploredConcepMaps goToGraph={goToGraph} exploredConceptMaps={history} deleteCountSetter={setDeleteCount} />
        </div>
    )
}