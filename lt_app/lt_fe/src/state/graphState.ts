interface GraphState {
    hovered_node: string | null;
    selected_node: string | null;
}

function initializeEphemeralGraphState() {
    if (!Object.hasOwn(window, 'graph_state')) {
        
        (window as any)['graph_state'] = {
            hovered_node: null,
            selected_node: null
        } as GraphState;

        console.log('Graph state container initialized');
    }
}

function removeEphemeralGraphState() {
    if (Object.hasOwn(window, 'graph_state')) {
        delete (window as any)['graph_state'];
        console.log('Graph state container removed');
    }
}

function getEphemeralGraphState(): GraphState {
    return (window as any)['graph_state'];
}

export {
    initializeEphemeralGraphState,
    removeEphemeralGraphState,
    getEphemeralGraphState
}