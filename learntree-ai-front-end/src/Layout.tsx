import App from "./App";
import { useEffect, useState } from "react";
import Header from "./components/Header";
import HubPoolContext, { IHubConnectionPool } from "./contexts/SignalRHubContext";
import ConnectionPool from "./services/connectionPool";
import QueryBar from "./components/QueryBar";

const connections = new ConnectionPool()
	.addConnection("mainHubConnection")
	.addConnection("secondaryHubConnection")
	.initializeAll();

const connectionPool: IHubConnectionPool = {
	connectionPool: connections
};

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
			<QueryBar />
			<HubPoolContext.Provider value={connectionPool}>
				<App height={(window.innerHeight/16) - 4.5}/>
			</HubPoolContext.Provider>
		</div>
	);
}