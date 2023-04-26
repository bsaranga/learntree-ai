import { HubConnectionState } from "@microsoft/signalr";
import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import replaceAt from "../../utilities/replaceAt";

export interface IHubConnectionState {
    name: string;
    connection: HubConnectionState;
}

const initialState: IHubConnectionState[] = [];

export const connectionPoolSlice = createSlice({
	name: "signalRConnectionPool",
	initialState,
	reducers: {
		registerConnection: (state, action: PayloadAction<string>) => {
			return [...state, {
				name: action.payload,
				connection: HubConnectionState.Disconnected
			}];
		},
		connected: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, connection: HubConnectionState.Connected});
		},
		connecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, connection: HubConnectionState.Connecting});
		},
		reconnecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, connection: HubConnectionState.Reconnecting});
		},
		disconnecting: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, connection: HubConnectionState.Disconnecting});
		},
		disconnected: (state, action: PayloadAction<string>) => {
			const index = state.map(s => s.name).indexOf(action.payload);
			return replaceAt(state, index, {name: action.payload, connection: HubConnectionState.Disconnected});
		},
	}
});

export const {registerConnection, connected, connecting, reconnecting, disconnecting, disconnected} = connectionPoolSlice.actions;
export default connectionPoolSlice.reducer;