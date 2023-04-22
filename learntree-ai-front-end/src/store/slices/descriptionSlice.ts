import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import IDescription from "../interfaces/IDescription";

const initialState: IDescription = {
	description: "",
	descriptionType: "Standard"
};

export const descriptionSlice = createSlice({
	name: "Description",
	initialState,
	reducers: {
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

export const { addDescription, addDescriptionType, removeDescription } = descriptionSlice.actions;
export default descriptionSlice.reducer;