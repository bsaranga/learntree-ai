import HomeBackground from "@/app/[[...slug]]/HomeBackground";
import GraphClient from "./GraphClient";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import InfoPanel from "./InfoPanel";
import { getConceptMapMetadata } from "@/actions/dataActions";
import dynamic from "next/dynamic";

export default async function DeepGraph({params}: {params: {id: string}}) {
    const conceptMapMetadata = await getConceptMapMetadata(params.id);
    const GraphView = dynamic(() => import('../../../components/graph/GraphView'), {ssr: false});
    return <>
        <main className="flex w-full">
            <div id='reduced_container' className='w-full m-1 rounded-md relative overflow-clip'>
                <div className="w-full h-full bg-white">
                    <ResizablePanelGroup direction="horizontal">
                        <ResizablePanel>
                            <div className="h-full flex items-center justify-center">
                                <GraphView cmapMetadata={conceptMapMetadata} />
                            </div>
                        </ResizablePanel>
                        <ResizableHandle className="bg-slate-200 w-[0.2rem]"/>
                        <ResizablePanel defaultSize={45} maxSize={65} minSize={100/3}>
                            <InfoPanel/>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </div>
                <div className='absolute w-full h-full top-0 bg-white -z-[1]'>
                    <HomeBackground />
                </div>
            </div>
        </main>
        <GraphClient/>
    </>
}