const GraphSubject = {
    notify: () => {},
    subscribe: function(notifier: () => void) {
        this.notify = notifier;
    }
}

export default GraphSubject;