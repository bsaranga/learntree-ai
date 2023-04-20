import { create } from "zustand";
import { devtools, redux } from "zustand/middleware";
import IGraphState from "../interfaces/IGraphState";
import { ActionPayload } from "../storeUtils";
import GraphNode from "../../models/graphModels/graphNode";
import { LinkObject } from "react-force-graph-2d";

export const { addNode, addEdge, removeNode, removeEdge } = {
	addNode: "ADD_NODE",
	addEdge: "ADD_EDGE",
	removeNode: "REMOVE_NODE",
	removeEdge: "REMOVE_EDGE"
};

const initialState: IGraphState = {
	nodes: [],
	edges: []
};

const reducer = (state: IGraphState, {type, payload}: ActionPayload): IGraphState => {
	switch (type) {
	case addNode:
		return { ...state, nodes: [...state.nodes, payload]};
	case removeNode:
		return { ...state, nodes: state.nodes.filter(n => (n as GraphNode).id != (payload as GraphNode).id)};
	case addEdge:
		return { ...state, edges: [...state.edges, payload]};
	case removeEdge:
		return { ...state, edges: state.edges.filter(e => (e as LinkObject) != (payload as LinkObject))};
	default:
		return initialState;
	}
};

const useGraphStore = create(devtools(redux(reducer, initialState), {name: "GraphSlice"}));
export default useGraphStore;