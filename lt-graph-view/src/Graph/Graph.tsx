import ForceGraph from "react-force-graph-2d";
import data from './data.json';

export default function Graph() {
    console.log("Rendered");
    return <>
        <ForceGraph graphData={data} enableNodeDrag={true}/>
    </>
}