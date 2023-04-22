import { configureStore } from "@reduxjs/toolkit";
import hubConnectionState from "./slices/connectionSlice";
import chatContext from "./slices/chatContextSlice";
import graphSlice from "./slices/graphSlice";

const store = configureStore({
	reducer: {
		hubConnectionState,
		chatContext,
		graphSlice
	}
});

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export default store;
