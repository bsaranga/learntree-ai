'use client'

import { neoFetchClient } from "@/helpers/clientUtils";
import { XIcon as CloseIcon } from "lucide-react";
import { useRouter } from "next/navigation"
import { MouseEvent } from "react";

export default function ConceptMapCard({
    id,
    key, 
    name, 
    seedTopics, 
    field, 
    description
    }: {
      id: string,
      key: string,
      name: string,
      seedTopics: string[],
      field: string,
      description: string
    }) {
      
      const router = useRouter();
      
      function handleClick(cmapId: string, event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        router.push(`/graph/${cmapId}`);
      }

      function handleDelete(cmapId: string, event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();
        console.log('delete', cmapId);
        neoFetchClient(`/cmapmetadata/${cmapId}`, { method: 'DELETE' }).then(() => {
          router.refresh();
        });
      }


    return (
      <div id="outer_card" key={key} className="group hover:-translate-y-[2px] hover:border-slate-200 transition-all duration-200 shadow-lg w-[26rem] h-[15rem] p-5 border-2 border-slate-100 rounded-md flex flex-col justify-between">
        <div id="upper-section">
          <div id="top-row" className="flex justify-between items-center">
            <div className="group/title flex flex-col hover:cursor-pointer" onClick={(event) => handleClick(id, event)}>
              <div className="group-hover/title:bg-blue-50 w-fit px-1 text-xs">{field}</div>
              <div className="group-hover/title:bg-blue-100 px-1 text-sm font-medium overflow-hidden text-nowrap text-ellipsis">{name}</div>
            </div>
            <CloseIcon size={18} onClick={(event) => handleDelete(id, event)} className="opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-300 text-slate-500 hover:text-red-600 hover:cursor-pointer"/>
          </div>
          <div className="text-[0.75rem] mt-2 px-1 h-[5rem] overflow-y-auto">{description}</div>
        </div>
        {/*--------------------------------------------------------------*/}
        <div id="lower-section" className="h-[3.5rem] overflow-y-auto">
          <div className="px-1 flex flex-wrap gap-1">
            {
              seedTopics.map((topic, index) => (
                <span key={index} className="bg-gray-200 text-xs px-2 py-1 rounded-sm">{topic}</span>
              ))
            }
          </div>
        </div>
      </div>
    )
}