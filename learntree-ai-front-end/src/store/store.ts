import { configureStore } from "@reduxjs/toolkit";
import hubConnectionState from "./slices/connectionSlice";
import chatContext from "./slices/chatContextSlice";

const store = configureStore({
	reducer: {
		hubConnectionState,
		chatContext,
	}
});

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export default store;
