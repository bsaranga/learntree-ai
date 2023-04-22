import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import IGraphStore from "../interfaces/IGraphStore";
import GraphNode from "../../models/graphModels/graphNode";
import { LinkObject } from "react-force-graph-2d";

const initialState: IGraphStore = {
	nodes: [],
	edges: [],
	activeNode: null,
	rootSource: null,
	currentLinkCount: 0,
};

export const graphSlice = createSlice({
	name: "GraphSlice",
	initialState,
	reducers: {
		addNode: (state, action: PayloadAction<GraphNode>) => {
			return {...state, nodes: [...state.nodes, action.payload]};
		},
		addEdge: (state, action: PayloadAction<LinkObject>) => {
			return {...state, edges: [...state.edges, action.payload]};
		},
		setActiveNode: (state, action: PayloadAction<GraphNode>) => {
			return {...state, activeNode: action.payload};
		},
		setRootSource: (state, action: PayloadAction<string | null>) => {
			return {...state, rootSource: action.payload};
		},
		incrementLinkCount: (state) => {
			return {...state, currentLinkCount: state.currentLinkCount + 1};
		},
		resetLinkCount: (state) => {
			return {...state, currentLinkCount: 0};
		}
	}
});

export const { addNode, addEdge, setActiveNode, setRootSource, incrementLinkCount, resetLinkCount } = graphSlice.actions;
export default graphSlice.reducer;