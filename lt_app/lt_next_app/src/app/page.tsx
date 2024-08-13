import { KnowledgeGraphCreator } from "@/components/KnowledgeGraphCreator";

export default async function Home() {

  return (
    <main className="flex flex-col items-center py-10">
      <KnowledgeGraphCreator />
    </main>
  );
}
