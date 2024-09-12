import { ConceptMapCreatorDialog } from "@/components/dialogs/ConceptMapCreator";

export default async function Home() {

  return (
    <main className="flex flex-col items-center py-10">
      <ConceptMapCreatorDialog />
    </main>
  );
}
