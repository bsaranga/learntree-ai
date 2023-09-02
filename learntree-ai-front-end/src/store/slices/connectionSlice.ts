import { HubConnectionState } from "@microsoft/signalr";
import { createSlice } from "@reduxjs/toolkit";

export interface ISignalRConnectionState {
    connection: HubConnectionState
}

const initialState: ISignalRConnectionState = {
	connection: HubConnectionState.Disconnected
};

export const signalRConnectionSlice = createSlice({
	name: "SignalR_Connectivity",
	initialState,
	reducers: {
		connected: () => {
			return { connection: HubConnectionState.Connected };
		},
		connecting: () => {
			return { connection: HubConnectionState.Connecting };
		},
		reconnecting: () => {
			return { connection: HubConnectionState.Reconnecting };
		},
		disconnecting: () => {
			return { connection: HubConnectionState.Disconnecting };
		},
		disconnected: () => {
			return { connection: HubConnectionState.Disconnected };
		},
	}
});

export const {connected, connecting, reconnecting, disconnecting, disconnected} = signalRConnectionSlice.actions;
export default signalRConnectionSlice.reducer;