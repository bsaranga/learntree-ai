import { getAllConceptMapMetadata } from "@/actions/dataActions";
import ConceptMapCard from "@/components/ConceptMapCard";
import { ConceptMapCreatorDialog } from "@/components/dialogs/ConceptMapCreator";


export default async function Home() {
  const allConceptMapMetadata = await getAllConceptMapMetadata();
  return (
    <main className="flex flex-col p-10 gap-2 border-2 w-">
      <div className="text-2xl font-bold">Concept Maps</div>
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
      <span>
        <ConceptMapCreatorDialog />
      </span>
    </main>
  );
}
