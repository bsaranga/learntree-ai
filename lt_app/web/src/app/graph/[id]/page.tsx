import dynamic from "next/dynamic";
import GraphClient from "./GraphClient";
import Spinner from "@/components/elements/Spinner";
import { getConceptMapMetadata } from "@/actions/dataActions";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import InfoPanel from "./InfoPanel";

export default async function Graph(props: {params: Promise<{id: string}>}) {
    const params = await props.params;
    const conceptMapMetadata = await getConceptMapMetadata(params.id);
    const GraphView = dynamic(() => import('../../../components/graph/GraphView'), {
        loading: () => <div className="h-full w-full flex items-center justify-center dark:bg-slate-800">
            <div className="flex items-center flex-col gap-2">
                <Spinner/>
                <div className="font-medium text-slate-600 dark:text-slate-200">Loading</div>
            </div>
        </div>
    });
    return <>
        <main className="flex w-full">
            <div className='w-full relative'>
                <div className="w-full bg-white">
                    <ResizablePanelGroup direction="horizontal">
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3}>
                            <div className="h-full flex items-center justify-center">
                                <GraphView cmapMetadata={conceptMapMetadata} />
                            </div>
                        </ResizablePanel>
                        <ResizableHandle className="bg-slate-200 dark:bg-slate-500 w-[0.2rem]"/>
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3} className="dark:bg-slate-900">
                            <InfoPanel/>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </div>
            </div>
        </main>
        <GraphClient/>
    </>
}