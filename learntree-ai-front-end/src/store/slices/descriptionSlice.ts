import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import IDescription from "../interfaces/IDescription";
import { KatexData } from "react-latex-next/dist/types";

const initialState: IDescription = {
	description: "",
	katex: [],
	descriptionType: "Standard"
};

export const descriptionSlice = createSlice({
	name: "Description",
	initialState,
	reducers: {
		addKatex: (state, action: PayloadAction<KatexData[]>) => {
			return {...state, katex: action.payload };
		},
		removeKatex: (state) => {
			return {...state, katex: [] };
		},
		addDescription: (state, action: PayloadAction<string>) => {
			return {...state, description: state.description + action.payload};
		},
		addDescriptionType: (state, action: PayloadAction<"ELI5" | "Standard" | "Expert" | null>) => {
			return {...state, descriptionType: action.payload};
		},
		removeDescription: (state) => {
			return {...state, description: "" };
		}
	}
});

export const { addDescription, addDescriptionType, removeDescription, addKatex, removeKatex } = descriptionSlice.actions;
export default descriptionSlice.reducer;