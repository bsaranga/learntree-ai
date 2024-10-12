import { getAllConceptMapMetadata } from "@/actions/dataActions";
import ConceptMapCard from "@/components/ConceptMapCard";
import { ConceptMapCreatorDialog } from "@/components/dialogs/ConceptMapCreator";


export default async function Home() {
  const allConceptMapMetadata = await getAllConceptMapMetadata();
  return (
    <main className="flex w-full justify-center">
      <div id="main_container" className="mt-6 w-[90rem] flex flex-col gap-6">
        <div className="text-2xl font-medium">Concept Maps</div>
        <span><ConceptMapCreatorDialog /></span>
        <div className="flex flex-wrap gap-4">
          {
            allConceptMapMetadata.map((cmap, i) => <ConceptMapCard 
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
