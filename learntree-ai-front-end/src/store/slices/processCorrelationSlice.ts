import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface IProcess {
	processName: string,
	correlationId: string
}

interface IProcessCorrelation {
	correlations: IProcess[]
}

const initialState: IProcessCorrelation = {
	correlations: []
};

export const processCorrelation = createSlice({
	name: "ProcessCorrelation",
	initialState,
	reducers: {
		setCorrelatedProcess: (state, action: PayloadAction<IProcess>) => {
			return { correlations: [...state.correlations, action.payload] };
		},
		removeCorrelation: (state, action: PayloadAction<string>) => {
			return { correlations: state.correlations.filter(c => c.correlationId != action.payload) };
		}
	}
});

export const { setCorrelatedProcess, removeCorrelation } = processCorrelation.actions;
export default processCorrelation.reducer;