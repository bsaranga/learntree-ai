import GraphView from "../../../components/graph/GraphView";
import { getConceptMapMetadata } from "@/actions/dataActions";

export default async function Graph({params}: {params: {id: string}}) {
    const conceptMapMetadata = await getConceptMapMetadata(params.id);
    console.log(conceptMapMetadata);
    return (
        <GraphView cmapMetadata={conceptMapMetadata} />
    )
}