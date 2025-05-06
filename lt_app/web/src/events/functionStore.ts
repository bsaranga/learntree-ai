const functionStore = new Map<string, Function>();

type SupportedFunctions = 'updateNodes'

function registerFunction(name: SupportedFunctions, func: Function): void {
    if (!functionStore.has(name)) {
        functionStore.set(name, func);
    }
}

function unregisterAllFunctions(): void {
    functionStore.clear();
}

function getFunction(name: SupportedFunctions): Function | undefined {
    return functionStore.get(name);
}

export {
    getFunction,
    registerFunction,
    unregisterAllFunctions,
}