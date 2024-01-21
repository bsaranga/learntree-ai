const GraphSubject = {
    notify: async () => Promise<void>,
    subscribe: function(notifier: () => Promise<void>) {
        this.notify = notifier;
    }
}

export default GraphSubject;