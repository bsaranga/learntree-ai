import { HubConnection } from "@microsoft/signalr";
import { createContext } from "react";

interface IHubConnection {
    name: string,
    connection: HubConnection
}
interface IHubConnectionPool {
    connectionPool: IHubConnection[]
}

const HubPoolContext = createContext<IHubConnectionPool | null>(null);
export default HubPoolContext;