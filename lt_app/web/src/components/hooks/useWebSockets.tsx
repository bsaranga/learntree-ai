import client_config from "@/client_config";
import { useLTStore } from "@/state/provider";
import { useEffect } from "react";

export function useWebSocket() {
    const { host, port } = client_config;
    const { clientId, webSocketConnection, setWebSocketConnection } = useLTStore(state => state);

    useEffect(() => {

        let socketCopy: WebSocket | null = null;

        if (clientId != null ) {
        
            const socket = new WebSocket(`ws://${host}:${port}/ws?client_id=${clientId}`);
            socketCopy = socket;

            socket.onopen = () => {
                console.log(`%cWebSocket connection opened, [ClientID: ${clientId}]`, "color: lime");
                setWebSocketConnection(socket);
            };

            socket.onmessage = (event) => {
                console.log("%cMessage from server:", "color: mediumslateblue", event.data);
            };

            socket.onclose = () => {
                console.log(`%cWebSocket connection closed, [ClientID: ${clientId}]`, "color: lightcoral");
                setWebSocketConnection(null);
            };
        }

        return () => {
            if (socketCopy) {
                socketCopy.close();
            }
            setWebSocketConnection(null);
            console.log("WebSocket connection closed on cleanup");
        };
    }, [host, port, clientId, setWebSocketConnection]);

    return webSocketConnection;
}