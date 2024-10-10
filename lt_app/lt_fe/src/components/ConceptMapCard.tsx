'use client'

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
      <div key={key} className="hover:border-slate-400 transition-colors duration-100 shadow-lg w-[430px] h-[240px] p-5 border-2 border-slate-100 rounded-md flex flex-col justify-between">
        <div id="upper-section">
          <div className="flex flex-col">
            <div className="text-xs">{field}</div>
            <div onClick={() => handleClick(id)} className="text-sm font-medium overflow-hidden text-nowrap text-ellipsis hover:cursor-pointer hover:underline underline-offset-4">{name}</div>
          </div>
          <div className="text-sm mt-4 h-[80px] overflow-y-scroll">{description}</div>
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