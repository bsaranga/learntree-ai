import { createCustomEvent } from "./PubSub";

// TYPES
const onContextMenuAction: string = "ON_CONTEXT_MENU_ACTION";
type contextMenuActions = 'define' | 'explain' | 'eli5' | 'delete'

// CUSTOM EVENTS
const defineCtxMenuAction = createCustomEvent(onContextMenuAction, 'define');
const explainCtxMenuAction = createCustomEvent(onContextMenuAction, 'explain');
const eli5CtxMenuAction = createCustomEvent(onContextMenuAction, 'eli5');
const deleteCtxMenuAction = createCustomEvent(onContextMenuAction, 'delete');

const descriptionClosed = createCustomEvent<boolean>('descriptionClosed', true);
const reloadHistoryEvent = createCustomEvent('reload-history', {});
const cancelExplanation = createCustomEvent('cancel-explanation', {});

const doneExplanation = createCustomEvent('done-explanation', {});

export { onContextMenuAction, type contextMenuActions }
export { descriptionClosed, reloadHistoryEvent, cancelExplanation, defineCtxMenuAction, explainCtxMenuAction, eli5CtxMenuAction, deleteCtxMenuAction, doneExplanation }