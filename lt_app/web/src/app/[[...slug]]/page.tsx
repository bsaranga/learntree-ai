import '../customscroll.css'
import { getAllConceptMapMetadata } from "@/actions/dataActions";
import ConceptMapCard from "@/components/ConceptMapCard";
import { ConceptMapCreatorDialog } from "@/components/dialogs/ConceptMapCreator";

function NoData({message}: {message?: string}) {
  return <>
    <div className="w-full flex justify-center items-center h-[75%]">
      <div className="text-lg text-slate-500">{message}</div>
    </div>
  </>
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { slug: [""] },
    { slug: ["1"] },
    { slug: ["2"] },
    { slug: ["3"] },
    { slug: ["4"] },
  ]
}

export default async function Home({params}: {params: {slug: string}}) {
  const { slug } = await params;
  console.log(`Current Page: ${slug}`);
  const allConceptMapMetadata = await getAllConceptMapMetadata();
  return (
    <main className="flex w-full justify-center">
      <div id="main_container" className="mt-9 w-[82rem] flex flex-col gap-6">
        <div className='flex justify-between px-4'>
          <div className="text-3xl font-medium">Concept Maps</div>
          <span><ConceptMapCreatorDialog /></span>
        </div>
        <div className="flex flex-wrap gap-4 pl-2">
          {
            allConceptMapMetadata.length == 0 ? <NoData message="Create a new concept map to get started"/> : 
            allConceptMapMetadata.sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).map((cmap, i) => <ConceptMapCard 
              key={`cmap_${i}`}
              id={cmap.id}
              name={cmap.name} 
              description={cmap.description!} 
              field={cmap.field}
              seedTopics={cmap.seedTopics}
              />)
          }
        </div>
      </div>
    </main>
  );
}
