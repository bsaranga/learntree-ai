import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IGraphState {
	rootNode?: string
}

const initialState: IGraphState = {
	
};

export const graphSlice = createSlice({
	name: "graphSlice",
	initialState,
	reducers: {
		setRootNode: (state, action: PayloadAction<string>) => {
			return {...state, rootNode: action.payload};
		}
	}
});

export const { setRootNode } = graphSlice.actions;
export default graphSlice.reducer;