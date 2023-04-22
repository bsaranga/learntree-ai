import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import IChatRequestModel from "../../models/requestModels/IChatRequestModel";

const initialState: IChatRequestModel = {
	ConnectionId: "",
	Concept: "",
	Domain: "",
	IncludeEquations: false
};

interface IQueryState {
    Concept: string,
    Domain: string
}

export const chatContextSlice = createSlice({
	name: "ChatContext",
	initialState,
	reducers: {
		setConnectionId: (state, action: PayloadAction<string>) => {
			return {...state, ConnectionId: action.payload};
		},
		setQueryState: (state, action: PayloadAction<IQueryState>) => {
			return {...state, Concept: action.payload.Concept, Domain: action.payload.Domain};
		},
		setEquationState: (state, action: PayloadAction<boolean>) => {
			return {...state, IncludeEquations: action.payload};
		},
	}
});

export const { setConnectionId, setQueryState, setEquationState } = chatContextSlice.actions;
export default chatContextSlice.reducer;