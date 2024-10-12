'use client'

import { CircleArrowRight } from "lucide-react";
import { useRouter } from "next/navigation"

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
      
      function handleClick(cmapId: string) {
        router.push(`/graph/${cmapId}`);
      }

    return (
      <div key={key} className="hover:-translate-y-[2px] hover:border-slate-200 transition-all duration-200 shadow-lg w-[430px] h-[240px] p-5 border-2 border-slate-100 rounded-md flex flex-col justify-between">
        <div id="upper-section">
          <div id="top-row" className="flex justify-between items-center">
            <div className="flex flex-col">
              <div className="text-xs">{field}</div>
              <div className="text-sm font-medium overflow-hidden text-nowrap text-ellipsis">{name}</div>
            </div>
            <CircleArrowRight onClick={() => handleClick(id)} className="text-slate-500 hover:text-blue-600 hover:cursor-pointer"/>
          </div>
          <div className="text-sm mt-4 h-[80px] overflow-y-auto">{description}</div>
        </div>
        {/*--------------------------------------------------------------*/}
        <div id="lower-section">
          <div className="mt-4 flex flex-wrap gap-1">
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