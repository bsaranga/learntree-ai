import * as signalR from "@microsoft/signalr";
import configuration from "../assets/config.json";
import { HubConnection } from "@microsoft/signalr";

const baseUrl = configuration.server_base_url;

function createHubConnection(connectionName?: string | null): HubConnection {
	console.log(`Creating Hub Connection with name: ${connectionName}`);
	return new signalR.HubConnectionBuilder()
		.withAutomaticReconnect()
		.withUrl(`${baseUrl}${configuration.ws_hub}`)
		.build();
}

export default createHubConnection;