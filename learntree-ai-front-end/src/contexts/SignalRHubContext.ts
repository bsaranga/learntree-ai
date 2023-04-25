import { HubConnection } from "@microsoft/signalr";
import { createContext } from "react";

export interface IHubConnection {
    name: string,
    connection: HubConnection
}
export interface IHubConnectionPool {
    connectionPool: IHubConnection[]
}

const HubPoolContext = createContext<IHubConnectionPool | null>(null);
export default HubPoolContext;