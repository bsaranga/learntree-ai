import { configureStore } from "@reduxjs/toolkit";
import hubConnectionState from "./slices/connectionSlice";

const store = configureStore({
	reducer: {
		hubConnectionState
	}
});

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export default store;
