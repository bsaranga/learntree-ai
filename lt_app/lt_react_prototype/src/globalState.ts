// THIS STATE IS SAFE TO BE ACCESSED VIA EVENT HANDLERS OR SIDE EFFECTS
// THAT HAPPENS WITHIN COMPONENTS, BUT NOT FOR COMPONENTS TO REACTIVELY RENDER.

interface IGlobalState {
    streaming: boolean;
}

const initialState: IGlobalState = {
    streaming: false,
}

declare global {
    interface Window { globalState: IGlobalState; }
}

const __initializeGlobalState = () => { window.globalState = window.globalState || initialState; }
const __getApiStreamState = () => window.globalState.streaming;
const __setApiStreamState = (state: boolean) => { window.globalState.streaming = state; };

export { __initializeGlobalState, __getApiStreamState, __setApiStreamState };