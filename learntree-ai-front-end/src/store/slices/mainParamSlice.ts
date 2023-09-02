import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import IMainParameters from "../interfaces/IMainParams";

const initialState: IMainParameters = {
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
		clearParams: (state) => {
			return {...state, concept: "", domain: ""};
		}
	}
});

export const { addConcept, addDomain, setStrictMode, clearParams } = mainParamSlice.actions;
export default mainParamSlice.reducer;