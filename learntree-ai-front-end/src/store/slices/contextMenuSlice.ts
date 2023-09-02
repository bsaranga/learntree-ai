import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import GraphNode from "../../models/graphModels/graphNode";

interface IContextMenu {
	showContext: boolean,
	activeNode?: GraphNode,
	screenPos: number[],
}

const initialState: IContextMenu = {
	showContext: false,
	screenPos: [0,0]
};

export const contextMenuSlice = createSlice({
	name: "ContextMenuSlice",
	initialState,
	reducers: {
		setContextDisplay: (state, action: PayloadAction<boolean>) => {
			return {...state, showContext: action.payload};
		},
		attachActiveNode: (state, action: PayloadAction<GraphNode>) => {
			return {...state, activeNode: action.payload};
		},
		setScreenPos: (state, action: PayloadAction<number[]>) => {
			return {...state, screenPos: action.payload};
		}
	}
});

export const { setContextDisplay, attachActiveNode, setScreenPos } = contextMenuSlice.actions;
export default contextMenuSlice.reducer;