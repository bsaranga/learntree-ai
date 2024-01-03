const targetNode = document.getElementById("root");
const config = { childList: true };

const viewRootRendered = new Event("viewRootRendered");

// Callback function to execute when mutations are observed
const callback = (mutationList, observer) => {
    for (const mutation of mutationList) {
        if (mutation.type === "childList") {
            if ([...mutation.addedNodes].map(node => node.id).includes('viewRoot')) {
                document.dispatchEvent(viewRootRendered);
            }
        }
    }
};

const observer = new MutationObserver(callback);
observer.observe(targetNode, config);