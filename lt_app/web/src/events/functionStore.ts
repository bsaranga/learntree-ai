type updateNodes = () => void;
type setTextAreaVal = (text: string) => void;

type FunctionMap = {
  updateNodes: updateNodes;
  setTextAreaVal: setTextAreaVal;
};

const functionStore = new Map<keyof FunctionMap, FunctionMap[keyof FunctionMap]>();

function registerFunction<T extends keyof FunctionMap>(name: T, func: FunctionMap[T]): void {
    if (!functionStore.has(name)) {
        functionStore.set(name, func);
    }
}

function unregisterAllFunctions(): void {
    functionStore.clear();
}

function getFunction<T extends keyof FunctionMap>(name: T): FunctionMap[T] | undefined {
    return functionStore.get(name) as FunctionMap[T] | undefined;
}

export {
    getFunction,
    registerFunction,
    unregisterAllFunctions,
}