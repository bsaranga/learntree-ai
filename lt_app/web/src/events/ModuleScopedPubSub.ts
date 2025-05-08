import { nanoId } from "@/components/lib/utils";
import { SupportedEvents } from "./customEvents";

type ListenerCallback<K extends keyof SupportedEvents> = (...args: SupportedEvents[K]) => void;

type ListenerStore = {
    [K in keyof SupportedEvents]?: {
        [functionName: string]: ListenerCallback<K>;
    };
};

class PubSub {
    private listeners: ListenerStore = {};
    private static instance: PubSub;

    private constructor() {}

    static getInstance(): PubSub {
        if (!PubSub.instance) {
            PubSub.instance = new PubSub();
        }
        return PubSub.instance;
    }

    subscribe<K extends keyof SupportedEvents>(event: K, callback: ListenerCallback<K>): () => void {
        const functionName = callback.name || nanoId(10);

        if (!this.listeners[event]) {
            this.listeners[event] = {};
        }

        this.listeners[event][functionName] = callback;

        // Return an unsubscribe function
        return () => {
            if (this.listeners[event]) {
                delete this.listeners[event][functionName];
                if (Object.keys(this.listeners[event]!).length === 0) {
                    delete this.listeners[event];
                }
            }
        };
    }

    publish<K extends keyof SupportedEvents>(event: K, ...args: SupportedEvents[K]): void {
        if (this.listeners[event]) {
            Object.values(this.listeners[event]).forEach(callback => callback(...args));
        }
    }

    unsubscribe<K extends keyof SupportedEvents>(event: K, callback: ListenerCallback<K>): void {
        if (this.listeners[event]) {
            const functionName = Object.keys(this.listeners[event]!).find(
                key => this.listeners[event]![key] === callback
            );

            if (functionName) {
                delete this.listeners[event]![functionName];
                if (Object.keys(this.listeners[event]!).length === 0) {
                    delete this.listeners[event];
                }
            }
        }
    }

    unsubscribeAll(event: keyof SupportedEvents): void {
        delete this.listeners[event];
    }
}

export default PubSub.getInstance();
