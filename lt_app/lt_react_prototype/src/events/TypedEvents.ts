import { createCustomEvent } from "./PubSub";

interface ICustomEvent {
    eventName: string
    event: CustomEvent<any>
}

// TYPES

const onContextMenuAction: string = "ON_CONTEXT_MENU_ACTION";
type contextMenuActions = 'define' | 'explain' | 'eli5' | 'delete'
const contextMenuActionTypes = () => ({
    define: 'define',
    explain: 'explain',
    eli5: 'eli5',
    delete: 'delete'
});


// CUSTOM EVENTS

const firstTokenReceived: ICustomEvent = {
    eventName: "firstTokenReceived",
    event: createCustomEvent('firstTokenReceived', true)
}

const resetFirstTokenListeners: ICustomEvent = {
    eventName: "resetFirstTokenListeners",
    event: createCustomEvent('resetFirstTokenListeners', true)
}

const descriptionClosed: ICustomEvent = {
    eventName: 'descriptionClosed',
    event: createCustomEvent<boolean>('descriptionClosed', true)
}

const reloadHistoryEvent = createCustomEvent('reload-history', {});
const cancelExplanation = createCustomEvent('cancel-explanation', {});

export { onContextMenuAction, contextMenuActionTypes, type contextMenuActions }
export { firstTokenReceived, resetFirstTokenListeners, descriptionClosed, reloadHistoryEvent, cancelExplanation }