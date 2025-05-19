import client_config from "@/client_config";
import { useLTStore } from "@/state/provider";
import { useEffect, useRef, useState } from "react";

const DEBUG = false;

const MAX_RETRIES = 5;
const RETRY_INTERVAL = 2500; // 1 second
const HEARTBEAT_INTERVAL = 10000; // 10 seconds
const HEARTBEAT_TIMEOUT = 5000;   // 5 seconds

export function useWebSocket() {
    const { host, port } = client_config;
    const [connectionErrorCount, setConnectionErrorCount] = useState(0);
    const { clientId, webSocketConnection, setWebSocketConnection } = useLTStore(state => state);

    const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const heartbeatTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        let socket: WebSocket | null = null;

        // Reset connectionErrorCount when clientId changes
        setConnectionErrorCount(0);

        function startHeartbeat() {
            heartbeatIntervalRef.current = setInterval(() => {
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "ping" }));
                    if (DEBUG) console.log("%cSent ping to server", "color: lightblue");
                    heartbeatTimeoutRef.current = setTimeout(() => {
                        // No pong received in time
                        console.warn("No pong received, closing socket.");
                        socket?.close();
                    }, HEARTBEAT_TIMEOUT);
                }
            }, HEARTBEAT_INTERVAL);
        }

        function stopHeartbeat() {
            if (heartbeatIntervalRef.current) {
                clearInterval(heartbeatIntervalRef.current);
                heartbeatIntervalRef.current = null;
            }
            if (heartbeatTimeoutRef.current) {
                clearTimeout(heartbeatTimeoutRef.current);
                heartbeatTimeoutRef.current = null;
            }
        }

        if (clientId != null && connectionErrorCount < MAX_RETRIES) {
            console.log(`%cAttempting to connect to WebSocket, [ClientID: ${clientId}]`, "color: orange");
            socket = new WebSocket(`ws://${host}:${port}/ws?client_id=${clientId}`);

            socket.onopen = () => {
                console.log(`%cWebSocket connection opened, [ClientID: ${clientId}]`, "color: lime");
                if (retryTimeoutRef.current) {
                    clearTimeout(retryTimeoutRef.current);
                    retryTimeoutRef.current = null;
                }
                setWebSocketConnection(socket);
                startHeartbeat();
            };

            socket.onmessage = (event: any) => {
                // Handle pong
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === "pong") {
                        if (DEBUG) console.log("%cReceived pong from server", "color: lightcoral");
                        if (heartbeatTimeoutRef.current) clearTimeout(heartbeatTimeoutRef.current);
                        return;
                    }
                } catch {}
                console.log("%cMessage from server:", "color: mediumslateblue", event.data);
            };

            socket.onclose = () => {
                console.log(`%cWebSocket connection closed, [ClientID: ${clientId}]`, "color: lightcoral");
                setWebSocketConnection(null);
                stopHeartbeat();
                if (connectionErrorCount < MAX_RETRIES) {
                    retryTimeoutRef.current = setTimeout(() => {
                        setConnectionErrorCount(prev => prev + 1);
                    }, RETRY_INTERVAL);
                }
            };
        } else {
            if (connectionErrorCount >= MAX_RETRIES) {
                console.error(`%cMax retries reached for WebSocket connection, [ClientID: ${clientId}]`, "color: red");
                setWebSocketConnection(null);
            }
        }

        // Cleanup function
        return () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.close();
            }
            if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
            stopHeartbeat();
            setWebSocketConnection(null);
            setConnectionErrorCount(0); // Reset error count on unmount
        };
    }, [connectionErrorCount, host, port, clientId, setWebSocketConnection]);

    return webSocketConnection;
}