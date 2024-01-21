interface ISubscriber {
    unsubscribe: () => void;
}

interface IFollowupWork {
    withCallback: (cb: () => void) => void;
}

function createCustomEvent<T>(eventType: string, payload: T): CustomEvent<T> {
    return new CustomEvent<T>(eventType, {
        detail: payload
    });
}

function publishEvent<T>(event: CustomEvent<T>): IFollowupWork {
    document.dispatchEvent(event);
    return {
        withCallback: (cb: () => void) => {
            cb();
        }
    }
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
    createCustomEvent,
    publishEvent,
    subscribe
}