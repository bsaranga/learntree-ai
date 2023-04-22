import App from "./App";
import { useEffect, useState } from "react";
import Header from "./components/Header";
import HubContext from "./contexts/SignalRHubContext";
import Connection from "./services/signalRService";

export default function Layout() {

	const [windowResizeCount, setWindowResizeCount] = useState<number>(0);
	
	useEffect(() => {
		
		function resizeHandler() {
			setWindowResizeCount(c => c + 1);
		}

		window.addEventListener("resize", resizeHandler);

		return () => {
			window.removeEventListener("resize", resizeHandler);
		};

	}, [windowResizeCount]);

	return (
		<div>
			<Header/>
			<HubContext.Provider value={Connection}>
				<App height={(window.innerHeight/16) - 4.5}/>
			</HubContext.Provider>
		</div>
	);
}