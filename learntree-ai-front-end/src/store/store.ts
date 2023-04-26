import { configureStore } from "@reduxjs/toolkit";
import hubConnectionState from "./slices/connectionSlice";
import chatContext from "./slices/chatContextSlice";
import mainParams from "./slices/mainParamSlice";
import description from "./slices/descriptionSlice";
import processCorrelation from "./slices/processCorrelationSlice";
import connectionPoolSlice from "./slices/connectionPoolSlice";

const store = configureStore({
	reducer: {
		hubConnectionState,
		chatContext,
		mainParams,
		description,
		processCorrelation,
		connectionPoolSlice
	}
});

export const dispatcher = store.dispatch;
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export default store;
