import { ConceptMapCreatorDialog } from "@/components/dialogs/ConceptMapCreator";

export default async function Home() {
  const seedTopics = ["quantum-mechanics", "string-theory", "emergent-gravity", "quantum-gravity"];
  return (
    <main className="flex flex-col p-10 gap-2">
      <div className="text-2xl font-bold">Concept Maps</div>
      <div className="shadow-lg w-[450px] p-5 border border-slate-100 rounded-md">
        <div className="flex flex-col">
          <div className="text-xs">#Physics</div>
          <div className="text-sm font-medium overflow-hidden text-nowrap text-ellipsis hover:cursor-pointer hover:underline underline-offset-4">Emergent Gravity: String Theory & Quantum Mechanics</div>
        </div>
        <div className="text-sm mt-4">Lorem ipsum dolor sit amet consectetur adipisicing elit. Culpa, nam ab unde voluptatum perspiciatis, vero vitae corporis reprehenderit ex corrupti, minima suscipit aliquid iusto aut aperiam excepturi doloremque cupiditate vel?</div>
        <div className="mt-4 flex flex-wrap gap-1">
          {
            seedTopics.map((topic, index) => (
              <span key={index} className="bg-gray-200 text-xs p-1 rounded-md">{topic}</span>
            ))
          }
        </div>
			</div>
      <span>
        <ConceptMapCreatorDialog />
      </span>
    </main>
  );
}
