interface ISubscriber {
    unsubscribe: () => void;
}

function createCustomEvent<T>(eventType: string, payload: T): CustomEvent<T> {
    return new CustomEvent<T>(eventType, {
        detail: payload
    });
}

function publishEvent<T>(event: CustomEvent<T>): void {
    document.dispatchEvent(event);
}

function subscribe(eventType: string, eventHandler: (...args: any[]) => void): ISubscriber {
    document.addEventListener(eventType, eventHandler);
    return {
        unsubscribe: () => {
            document.removeEventListener(eventType, eventHandler);
        }
    }
}

export {
    type ISubscriber,
    createCustomEvent,
    publishEvent,
    subscribe
}