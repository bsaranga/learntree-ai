import { getAllConceptMapMetadata } from "@/actions/dataActions";
import ConceptMapCard from "@/components/ConceptMapCard";
import PageTitle from "./pageTitle";

function NoData({message}: {message?: string}) {
    return <>
      <div className="w-full flex justify-center items-center h-[75%]">
        <div className="text-lg text-slate-500">{message}</div>
      </div>
    </>
}

export default async function ConceptMaps() {
    const allConceptMapMetadata = await getAllConceptMapMetadata();
  return (
    <main className="flex w-full justify-center">
      <PageTitle title="Concept Maps"/>
      <div className='w-full bg-white dark:bg-[#282828]'>
        <div className="flex flex-col items-center gap-4 mt-2">
          {
            allConceptMapMetadata.length == 0 ? <NoData message="Create a new concept map to get started"/> : 
            allConceptMapMetadata.sort((a, b) => Date.parse(a.created_at!) - Date.parse(b.created_at!)).map((cmap, i) => <ConceptMapCard 
              key={`cmap_${i}`}
              id={cmap.id}
              name={cmap.name} 
              description={cmap.description!} 
              field={cmap.field}
              />)
          }
        </div>
      </div>
    </main>
  );
}