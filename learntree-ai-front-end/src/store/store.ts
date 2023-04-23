import { configureStore } from "@reduxjs/toolkit";
import hubConnectionState from "./slices/connectionSlice";
import chatContext from "./slices/chatContextSlice";
import mainParams from "./slices/mainParamSlice";
import description from "./slices/descriptionSlice";
import processCorrelation from "./slices/processCorrelationSlice";

const store = configureStore({
	reducer: {
		hubConnectionState,
		chatContext,
		mainParams,
		description,
		processCorrelation
	}
});

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export default store;
