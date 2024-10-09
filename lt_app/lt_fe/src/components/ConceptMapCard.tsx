'use client'
export default function ConceptMapCard({
    key, 
    name, 
    seedTopics, 
    field, 
    description
    }: {
      key: string,
      name: string,
      seedTopics: string[],
      field: string,
      description: string
    }) {
    return (
      <div key={key} className="shadow-lg w-[450px] h-[250px] p-5 border border-slate-100 rounded-md flex flex-col">
        <div className="flex flex-col">
          <div className="text-xs">{field}</div>
          <div className="text-sm font-medium overflow-hidden text-nowrap text-ellipsis hover:cursor-pointer hover:underline underline-offset-4">{name}</div>
        </div>
        <div className="text-sm mt-4">{description}</div>
        <div className="mt-4 flex flex-wrap gap-1">
          {
            seedTopics.map((topic, index) => (
              <span key={index} className="bg-gray-200 text-xs p-1 rounded-md">{topic}</span>
            ))
          }
        </div>
      </div>
    )
}