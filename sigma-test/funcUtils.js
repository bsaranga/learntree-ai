function stateMachine(initialState) {
    return {
        currentState: initialState,
        transitions: {},
    };
}