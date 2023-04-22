import { HubConnection } from "@microsoft/signalr";
import { createContext } from "react";

const HubContext = createContext<HubConnection | null>(null);
export default HubContext;