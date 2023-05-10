import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface IUtilities {
    timers: NodeJS.Timer[]
}

const initialState: IUtilities = {
	timers: [],
};

export const utilSlice = createSlice({
	name: "UtilSlice",
	initialState,
	reducers: {
		setTimer: (state, action: PayloadAction<NodeJS.Timer>) => {
			return {...state, timers: [...state.timers, action.payload]};
		}
	}
});

export const { setTimer } = utilSlice.actions;
export default utilSlice.reducer;