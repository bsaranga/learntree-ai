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
      <div>Home Page</div>
    </main>
  );
}
