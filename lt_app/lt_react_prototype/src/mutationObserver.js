const targetNode = document.getElementById("root");
const config = { attributes: true, childList: true, subtree: true };

// Callback function to execute when mutations are observed
const callback = (mutationList) => {
    for (const mutation of mutationList) {

        if (mutation.type === "attributes" && mutation.attributeName === 'data-panel-size') {
            if (mutation.target.getAttribute('data-panel-id') === 'graphContainer') {
                const graphContainerRendered = new CustomEvent("graphContainerRendered", { detail: { 
                    width: mutation.target.clientWidth, 
                    height: mutation.target.clientHeight 
                }});
                document.dispatchEvent(graphContainerRendered);
            }
        }
    }
};

const observer = new MutationObserver(callback);
observer.observe(targetNode, config);

window.addEventListener('resize', () => {
    const graphContainer = document.getElementsByClassName('__graphContainer')[0];
    const graphContainerDeviceResize = new CustomEvent("graphContainerDeviceResize", { detail: {
        width: graphContainer.clientWidth,
        height: graphContainer.clientHeight
    }})
    document.dispatchEvent(graphContainerDeviceResize);
})