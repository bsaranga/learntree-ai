'use client'
import Spinner from "@/components/elements/Spinner";
import { useSidebar } from "@/components/ui/sidebar";
import { CmapMetadata } from "@/dtos/response/cmapmetadata";
import dynamic from "next/dynamic";
import { useEffect } from "react";


const GraphView = dynamic(() => import('./components/GraphView'), {
    ssr: false,
    loading: () => <div className="h-full w-full flex items-center justify-center dark:bg-slate-800">
        <div className="flex items-center flex-col gap-2">
            <Spinner/>
            <div className="font-medium text-slate-600 dark:text-slate-200">Loading</div>
        </div>
    </div>
});

export default function GraphClient({conceptMapMetadata}: {conceptMapMetadata: CmapMetadata}) {
    
    const { setOpen } = useSidebar();
    
    useEffect(() => {
        setOpen(false);
    }, [setOpen]);
    
    return <div className="h-full flex items-center justify-center">
        <GraphView cmapMetadata={conceptMapMetadata} />
    </div>
}