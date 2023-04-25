import * as signalR from "@microsoft/signalr";
import configuration from "../assets/config.json";
import { HubConnection, LogLevel } from "@microsoft/signalr";

const baseUrl = configuration.server_base_url;

function createHubConnection(): HubConnection {
	return new signalR.HubConnectionBuilder()
		.withAutomaticReconnect()
		.configureLogging(LogLevel.Information)
		.withUrl(`${baseUrl}${configuration.ws_hub}`)
		.build();
}

export default createHubConnection;