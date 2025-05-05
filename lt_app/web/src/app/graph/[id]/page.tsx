import dynamic from "next/dynamic";
import GraphExplanation from "./GraphExplanation";
import GraphClient from "./GraphClient";
import Spinner from "@/components/elements/Spinner";
import HomeBackground from "@/app/[[...slug]]/HomeBackground";
import { getConceptMapMetadata } from "@/actions/dataActions";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import TabbedPanel from "./TabbedPanel";

export default async function Graph({params}: {params: {id: string}}) {
    const conceptMapMetadata = await getConceptMapMetadata(params.id);
    const GraphView = dynamic(() => import('../../../components/graph/GraphView'), {
        ssr: false,
        loading: () => <div className="h-full w-full flex items-center justify-center">
            <div className="flex items-center flex-col gap-2">
                <Spinner/>
                <div className="font-medium text-slate-600">Loading</div>
            </div>
        </div>
    });
    return <>
        <main className="flex w-full">
            <div id='reduced_container' className='w-full m-1 rounded-md relative'>
                <div className="w-full h-full bg-white">
                    <ResizablePanelGroup direction="horizontal">
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3}>
                            <div className="h-full flex items-center justify-center">
                                <GraphView cmapMetadata={conceptMapMetadata} />
                            </div>
                        </ResizablePanel>
                        <ResizableHandle className="bg-slate-200 w-[0.2rem]"/>
                        <ResizablePanel defaultSize={50} maxSize={65} minSize={100/3}>
                            <TabbedPanel>
                            </TabbedPanel>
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