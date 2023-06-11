import App from "./App";
import { useEffect, useState } from "react";
import Header from "./components/Header";
import HubPoolContext, { IHubConnectionPool } from "./contexts/SignalRHubContext";
import ConnectionPool from "./services/connectionPool";
import QueryBar from "./components/QueryBar";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { setContextDisplay } from "./store/slices/contextMenuSlice";

const connections = new ConnectionPool()
	.addConnection("mainHubConnection")
	.addConnection("secondaryHubConnection")
	.initializeAll();

const connectionPool: IHubConnectionPool = {
	connectionPool: connections
};

export default function Layout() {

	const [windowResizeCount, setWindowResizeCount] = useState<number>(0);
	const contextMenu = useAppSelector(s => s.contextMenuSlice);
	const dispatch = useAppDispatch();
	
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
		<>
			{
				contextMenu.showContext && 
				<div className="absolute w-24 h-24 bg-white text-center text-sm rounded-md shadow-md z-20" 
					style={{left: contextMenu.screenPos[0] - 10, top: contextMenu.screenPos[1] + 110}}
					onPointerLeave={() => dispatch(setContextDisplay(false))}
				>Mock Context</div>
			}
			<Header/>
			<QueryBar />
			<HubPoolContext.Provider value={connectionPool}>
				<App/>
			</HubPoolContext.Provider>
		</>
	);
}