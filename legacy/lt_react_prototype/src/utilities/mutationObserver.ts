import { graphContainerResizeCallback as resizeCb } from "../utilities";

export default function runMutationObserver(path: string) {
	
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

	if (!(window as any).hasOwnProperty("mutationObserver")) {
		(window as any).mutationObserver = new MutationObserver(callback);
	} else {
		if (path.includes('/explore')) {
			console.log('starting mutation observer');
			(window as any).mutationObserver.observe(targetNode as Node, config);
			window.addEventListener("resize", resizeCb, {
				capture: true
			});
		} else {
			console.log('stopping mutation observer');
			(window as any).mutationObserver.disconnect();
			window.removeEventListener("resize", resizeCb, {
				capture: true,
			});
		}
	}
}