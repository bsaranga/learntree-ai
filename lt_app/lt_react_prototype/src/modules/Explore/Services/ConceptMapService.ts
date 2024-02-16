import { MutableRefObject } from "react";
import { GraphData, LinkAttributes, LinkShape, NodeAttributes, NodeShape } from "../../../types/GraphTypes";
import { debounce } from "../../../utilities";

async function MarkConceptMapAsExplored(conceptMapId: string): Promise<boolean> {
    const response = await fetch(`/api/conceptmap/mark-as-explored?conceptMapId=${conceptMapId}`);
    return response.json();
}

async function GetGraphData(conceptMapId: string) {
    const response = await fetch(`/api/conceptmap/graph-data?conceptMapId=${conceptMapId}`);
    if (response.status == 200)
        return await response.json();
    else return null;
}

async function GetConceptMapMetaData(conceptMapId: string) {
    const response = await fetch(`/api/conceptmap/cmap-meta?conceptMapId=${conceptMapId}`);
    if (response.status != 400)
        return await response.json();
    
    return null;
}

function SaveGraphData(
    conceptMapId: string, 
    _nodes: NodeShape[], 
    _edges: LinkShape[], 
    _nodeAttr: MutableRefObject<NodeAttributes[]>, 
    _linkAttr: MutableRefObject<LinkAttributes[]>,
    callBack?: () => void){

	const graphData: GraphData = {
		nodes: _nodes.map(n => ({
			id: n.id,
			name: n.name,
			incoming: n.incoming,
			outgoing: n.outgoing,
			sharedNode: n.sharedNode,
			x: n.x,
			y: n.y
		})),
		edges: _edges.map(l => ({
			source: l.source.id,
			target: l.target.id,
			crossLink: l.crossLink
		})),
		nodeAttr: _nodeAttr.current,
		linkAttr: _linkAttr.current
	}

    console.log(graphData);

	fetch(`/api/conceptmap?conceptMapId=${conceptMapId}`, {
		method: 'POST',
		body: `${JSON.stringify(graphData)}`,
		headers: {
			'Content-Type': 'text/plain'
		}
	}).then(res => {
		if (res.status == 200 || res.status == 204) {
            if (callBack) 
                callBack();
        }
	}).catch(err => console.error(err))
}

const SaveGraphDataDebounced = debounce((
    conceptMapId: string, 
    nodes: NodeShape[], 
    edges: LinkShape[], 
    nodeAttr: MutableRefObject<NodeAttributes[]>, 
    linkAttr: MutableRefObject<LinkAttributes[]>,
    callBack?: () => void) => SaveGraphData(conceptMapId, nodes, edges, nodeAttr, linkAttr, callBack), 500);

async function GetExploredConcepMaps() {
	const exploredCMaps = await fetch(`/api/conceptmap/explored-cmaps`);
	const exploredCMapsJson: ExploredConceptMap[] = await exploredCMaps.json();

	return exploredCMapsJson;
}

async function UnexploreConceptMap(conceptMapId: string) {
	const response = await fetch(`/api/conceptmap/unexplore-cmap?conceptMapId=${conceptMapId}`, {
		method: 'DELETE'
	});

	return await response.json();
}

export { MarkConceptMapAsExplored, GetGraphData, GetConceptMapMetaData, SaveGraphDataDebounced, GetExploredConcepMaps, UnexploreConceptMap }