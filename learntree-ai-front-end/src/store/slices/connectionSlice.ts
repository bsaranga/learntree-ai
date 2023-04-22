import { HubConnectionState } from "@microsoft/signalr";
import { createSlice } from "@reduxjs/toolkit";
import { RootState } from "../store";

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
		connected: (state) => {
			state.connection = HubConnectionState.Connected;
		},
		connecting: (state) => {
			state.connection = HubConnectionState.Connecting;
		},
		reconnecting: (state) => {
			state.connection = HubConnectionState.Reconnecting;
		},
		disconnecting: (state) => {
			state.connection = HubConnectionState.Disconnecting;
		},
		disconnected: (state) => {
			state.connection = HubConnectionState.Disconnected;
		},
	}
});

export const {connected, connecting, reconnecting, disconnecting, disconnected} = signalRConnectionSlice.actions;
export const signalRHubConnectivity = (state: RootState) => state.hubConnectionState.connection;
export default signalRConnectionSlice.reducer;