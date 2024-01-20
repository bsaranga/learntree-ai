// ALL CUSTOM EVENTS AND ASSOCIATED TYPES

const onContextMenuAction: string = "ON_CONTEXT_MENU_ACTION";
type contextMenuActions = 'define' | 'explain' | 'eli5' | 'delete'
const contextMenuActionTypes = () => ({
    define: 'define',
    explain: 'explain',
    eli5: 'eli5',
    delete: 'delete'
});

export { onContextMenuAction, contextMenuActionTypes, type contextMenuActions }