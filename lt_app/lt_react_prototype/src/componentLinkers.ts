const appGraphLinker = {
    callBack: () => {},
    subscribe: function(callBack: () => void) {
        this.callBack = callBack;
    }
}

export default appGraphLinker;