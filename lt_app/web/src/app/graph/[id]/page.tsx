import GraphClient from "./GraphClient";
import { getConceptMapMetadata } from "@/actions/dataActions";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import InfoPanel from "./InfoPanel";

export default async function Graph(props: {params: Promise<{id: string}>}) {
    const params = await props.params;
    const conceptMapMetadata = await getConceptMapMetadata(params.id);
    return <>
        <main className="flex w-full">
            <div className='w-full relative'>
                <div className="w-full bg-white">
                    <ResizablePanelGroup direction="horizontal">
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3}>
                            <GraphClient conceptMapMetadata={conceptMapMetadata}/>
                        </ResizablePanel>
                        <ResizableHandle className="bg-slate-200 dark:bg-slate-500 w-[0.2rem]"/>
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3} className="dark:bg-slate-900">
                            <InfoPanel/>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </div>
            </div>
        </main>
    </>
}