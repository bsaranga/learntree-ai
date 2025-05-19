'use client';

import { useLTStore } from "@/state/provider";
import { useEffect, useState } from "react";

export default function WebSockTestClient() {
    const [message, setMessage] = useState("");
    const [ws, setWs] = useState<WebSocket | null>(null);
    const { setWebSocketConnection } = useLTStore(state => state);

    useEffect(() => {
        const socket = new WebSocket("ws://localhost:8000/ws?client_id=9sdfohusf");

        socket.onopen = () => {
            console.log("WebSocket connection opened");
            setWs(socket);
            setWebSocketConnection(socket);
            console.log("WebSocket connection set in store");
        };

        socket.onmessage = (event) => {
            console.log("Message from server:", event.data);
        };

        socket.onclose = () => {
            console.log("WebSocket connection closed");
            setWebSocketConnection(null);
        };

        return () => {
            socket.close();
            setWebSocketConnection(null);
            console.log("WebSocket connection closed on cleanup");
        };
    }, [setWebSocketConnection]);

    function handleSend() {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(message);
            setMessage("");
        } else {
            console.error("WebSocket is not open. Unable to send message.");
        }
    }

    return (
        <div className="w-full flex items-center space-x-2 p-4 bg-gray-50 dark:bg-gray-800 rounded shadow">
            <input
                type="text"
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Type a message"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition"
                onClick={handleSend}
            >
                Send
            </button>
        </div>
    );
}