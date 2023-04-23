import App from "./App";
import { useEffect, useState } from "react";
import Header from "./components/Header";
import HubPoolContext from "./contexts/SignalRHubContext";
import createHubConnection from "./services/signalRService";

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
			<HubPoolContext.Provider value={{
				connectionPool: [
					{
						name: "mainHubConnection",
						connection: createHubConnection("mainHubConnection")
					},
					{
						name: "secondaryHubConnection",
						connection: createHubConnection("secondaryHubConnection")
					}
				]
			}}>
				<App height={(window.innerHeight/16) - 4.5}/>
			</HubPoolContext.Provider>
		</div>
	);
}