import client_config from "@/client_config";
import { useLTStore } from "@/state/provider";
import { useEffect, useRef } from "react";

const DEBUG = false;

const MAX_RETRIES = 5;
const RETRY_INTERVAL = 2500; // 1 second
const HEARTBEAT_INTERVAL = 10000; // 10 seconds
const HEARTBEAT_TIMEOUT = 5000;   // 5 seconds

type MessageCallback = (event: MessageEvent) => Promise<void>;

export function useWebSocket(messageCallback: MessageCallback) {
    const { host, port } = client_config;
    const { clientId, webSocketConnection, setWebSocketConnection } = useLTStore(state => state);

    const connectionErrorCount = useRef(0);
    const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const heartbeatTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const socket = useRef<WebSocket | null>(null);

    useEffect(() => {

        function startHeartbeat() {
            heartbeatIntervalRef.current = setInterval(() => {
                if (socket.current && socket.current.readyState === WebSocket.OPEN) {
                    socket.current.send(JSON.stringify({ type: "ping" }));
                    if (DEBUG) console.log("%cSent ping to server", "color: lightblue");
                    heartbeatTimeoutRef.current = setTimeout(() => {
                        // No pong received in time
                        console.warn("No pong received, closing socket.");
                        socket.current?.close();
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

        function connect() {
            if (clientId == null || connectionErrorCount.current >= MAX_RETRIES) {
                return;
            }
            console.log(`%cAttempting to connect to WebSocket, [ClientID: ${clientId}]`, "color: orange");
            socket.current = new WebSocket(`ws://${host}:${port}/ws?client_id=${clientId}`);

            socket.current.onopen = () => {
                console.log(`%cWebSocket connection opened, [ClientID: ${clientId}]`, "color: lime");
                if (retryTimeoutRef.current) {
                    clearTimeout(retryTimeoutRef.current);
                    retryTimeoutRef.current = null;
                }
                setWebSocketConnection(socket.current);
                startHeartbeat();
                connectionErrorCount.current = 0; // Reset error count on successful connection
            };

            socket.current.onmessage = (event: any) => {
                // Handle pong
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === "pong") {
                        if (DEBUG) console.log("%cReceived pong from server", "color: lightcoral");
                        if (heartbeatTimeoutRef.current) clearTimeout(heartbeatTimeoutRef.current);
                        return;
                    }
                } catch {}
                messageCallback(event);
            };

            socket.current.onclose = () => {
                console.log(`%cWebSocket connection closed, [ClientID: ${clientId}]`, "color: lightcoral");
                setWebSocketConnection(null);
                stopHeartbeat();
                
                if (socket.current) {
                    if (connectionErrorCount.current == MAX_RETRIES - 1) {
                        console.error(`%cMax retries reached for WebSocket connection, [ClientID: ${clientId}]`, "color: red");
                        setWebSocketConnection(null);
                    }
                    if (connectionErrorCount.current < MAX_RETRIES) {
                        connectionErrorCount.current++;
                        retryTimeoutRef.current = setTimeout(() => {
                            connect();
                        }, RETRY_INTERVAL);
                    }
                }
            };
        }

        connect();

        // Cleanup function
        return () => {
            if (socket.current) {
                socket.current.close();
                socket.current = null;
            }
            if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
            stopHeartbeat();
            setWebSocketConnection(null);
        };
    }, [host, port, clientId, setWebSocketConnection]);

    return webSocketConnection;
}