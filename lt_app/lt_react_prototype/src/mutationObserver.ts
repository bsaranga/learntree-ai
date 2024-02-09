export default function runMutationObserver() {
	if (location.pathname.includes("/explore")) {
		console.log('Running mutation observer')
		const targetNode = document.getElementById("root");
		const config = { attributes: true, childList: true, subtree: true };
	
		// Callback function to execute when mutations are observed
		const callback = (mutationList: MutationRecord[]) => {
			for (const mutation of mutationList) {
				if (
					mutation.type === "attributes" &&
					mutation.attributeName === "data-panel-size"
				) {
					if (
						(mutation.target as HTMLElement).getAttribute("data-panel-id") ===
						"graphContainer"
					) {
						const graphContainerResize = new CustomEvent(
							"graphContainerResize",
							{
								detail: {
									width: (mutation.target as HTMLElement).clientWidth,
									height: (mutation.target as HTMLElement).clientHeight,
								},
							}
						);
						document.dispatchEvent(graphContainerResize);
					}
				}
			}
		};
	
		const observer = new MutationObserver(callback);
		observer.observe(targetNode as Node, config);
	
		window.addEventListener("resize", () => {
			const graphContainer =
				document.getElementsByClassName("__graphContainer")[0];
			const graphContainerDeviceResize = new CustomEvent(
				"graphContainerDeviceResize",
				{
					detail: {
						width: graphContainer.clientWidth,
						height: graphContainer.clientHeight,
					},
				}
			);
			document.dispatchEvent(graphContainerDeviceResize);
		});
	} else console.log('Mutation observer is not running')	
}