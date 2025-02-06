import HomeBackground from "@/app/[[...slug]]/HomeBackground";
import DeepGraphClient from "./DeepGraphClient";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

export default async function DeepGraph({params}: {params: {id: string}}) {
    console.log(params.id);
    return <>
        <main className="flex w-full">
            <div id='reduced_container' className='w-full m-1 rounded-md relative overflow-clip'>
                <div className="w-full h-full bg-white">
                    <ResizablePanelGroup direction="horizontal">
                        <ResizablePanel>
                            <div className="h-full flex items-center justify-center">
                                <div>Graph</div>
                            </div>
                        </ResizablePanel>
                        <ResizableHandle className="bg-slate-200 w-[0.2rem]"/>
                        <ResizablePanel>
                            <div className="h-full flex items-center justify-center">
                                <div>Info</div>
                            </div>
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </div>
                <div className='absolute w-full h-full top-0 bg-white -z-[1]'>
                    <HomeBackground />
                </div>
            </div>
        </main>
        <DeepGraphClient/>
    </>
}