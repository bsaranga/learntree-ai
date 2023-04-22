import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import IMainParamters from "../interfaces/IMainParams";

const initialState: IMainParamters = {
	concept: "",
	domain: "",
	strictMode: false
};

export const mainParamSlice = createSlice({
	name: "MainParams",
	initialState,
	reducers: {
		addConcept: (state, action: PayloadAction<string>) => {
			return {...state, concept: action.payload};
		},
		addDomain: (state, action: PayloadAction<string>) => {
			return {...state, domain: action.payload};
		},
		setStrictMode: (state, action: PayloadAction<boolean>) => {
			return {...state, strictMode: action.payload};
		},
	}
});

export const { addConcept, addDomain, setStrictMode } = mainParamSlice.actions;
export default mainParamSlice.reducer;