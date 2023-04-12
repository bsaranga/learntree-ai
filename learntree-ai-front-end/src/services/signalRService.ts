import * as signalR from "@microsoft/signalr";
import configuration from "../assets/config.json";

const baseUrl = configuration.server_base_url;
const Connection = new signalR.HubConnectionBuilder()
	.withAutomaticReconnect()
	.withUrl(`${baseUrl}${configuration.ws_hub}`)
	.build();

export default Connection;