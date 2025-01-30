import { getConceptMapMetadata } from "@/actions/dataActions";
import dynamic from "next/dynamic";

export default async function Graph({params}: {params: {id: string}}) {
    const conceptMapMetadata = await getConceptMapMetadata(params.id);

    const GraphView = dynamic(() => import('../../../components/graph/GraphView'), {ssr: false});
    return (
        <GraphView cmapMetadata={conceptMapMetadata} />
    )
}