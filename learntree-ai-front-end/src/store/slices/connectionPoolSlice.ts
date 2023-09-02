import { HubConnectionState } from "@microsoft/signalr";
import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import replaceAt from "../../utilities/replaceAt";

export interface IHubConnectionState {
    name: string;
    state: HubConnectionState;
    connectionId?: string | null;
}

const initialState: IHubConnectionState[] = [];

export const connectionPoolSlice = createSlice({
	name: "signalRConnectionPool",
	initialState,
	reducers: {
		registerConnection: (state, action: PayloadAction<string>) => {
			return [...state, {
				name: action.payload,
				state: HubConnectionState.Disconnected
			}];
		},
		connected: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, state: HubConnectionState.Connected});
		},
		connecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, state: HubConnectionState.Connecting});
		},
		reconnecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, state: HubConnectionState.Reconnecting});
		},
		disconnecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, state: HubConnectionState.Disconnecting});
		},
		disconnected: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, state: HubConnectionState.Disconnected});
		},
	}
});

export const {registerConnection, connected, connecting, reconnecting, disconnecting, disconnected} = connectionPoolSlice.actions;
export default connectionPoolSlice.reducer;